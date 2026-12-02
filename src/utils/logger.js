import { env } from '../config/env.js';

const ANSI = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  bold: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  gray: '\x1b[90m',
};

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLevel = LOG_LEVELS[env.logLevel] || LOG_LEVELS.info;

function formatTimestamp() {
  return new Date().toLocaleTimeString('es-ES', { hour12: false });
}

function formatLevel(level) {
  switch (level) {
    case 'error': return `${ANSI.red}${ANSI.bold} ERROR ${ANSI.reset}`;
    case 'warn': return `${ANSI.yellow}${ANSI.bold} WARN  ${ANSI.reset}`;
    case 'info': return `${ANSI.cyan}${ANSI.bold} INFO  ${ANSI.reset}`;
    case 'debug': return `${ANSI.gray}${ANSI.bold} DEBUG ${ANSI.reset}`;
    default: return level.toUpperCase();
  }
}

function formatMessage(level, message, data = null) {
  const time = `${ANSI.dim}${formatTimestamp()}${ANSI.reset}`;
  const lvl = formatLevel(level);
  let output = `${time} ${lvl} ${message}`;
  
  if (data) {
    output += `\n${ANSI.gray}${JSON.stringify(data, null, 2)}${ANSI.reset}`;
  }
  return output;
}

export const logger = {
  error: (message, data = null) => {
    if (LOG_LEVELS.error <= currentLevel) {
      console.error(formatMessage('error', message, data));
    }
  },

  warn: (message, data = null) => {
    if (LOG_LEVELS.warn <= currentLevel) {
      console.warn(formatMessage('warn', message, data));
    }
  },

  info: (message, data = null) => {
    if (LOG_LEVELS.info <= currentLevel) {
      console.log(formatMessage('info', message, data));
    }
  },

  debug: (message, data = null) => {
    if (LOG_LEVELS.debug <= currentLevel) {
      console.debug(formatMessage('debug', message, data));
    }
  },
};

// Pool monitoring
export class PoolMonitor {
  constructor(pool) {
    this.pool = pool;
    this.stats = {
      totalQueries: 0,
      failedQueries: 0,
      totalConnections: 0,
      connectionErrors: 0,
      averageQueryTime: 0,
      queryTimes: [],
    };
  }

  recordQuery(duration, success = true) {
    this.stats.totalQueries++;
    if (!success) {
      this.stats.failedQueries++;
    }
    this.stats.queryTimes.push(duration);
    if (this.stats.queryTimes.length > 1000) {
      this.stats.queryTimes.shift();
    }
    this.stats.averageQueryTime =
      this.stats.queryTimes.reduce((a, b) => a + b, 0) / this.stats.queryTimes.length;
  }

  recordConnectionError() {
    this.stats.connectionErrors++;
  }

  getStats() {
    return {
      ...this.stats,
      successRate: this.stats.totalQueries > 0
        ? ((this.stats.totalQueries - this.stats.failedQueries) / this.stats.totalQueries * 100).toFixed(2) + '%'
        : 'N/A',
    };
  }

  logStats() {
    logger.info('📊 Pool Statistics', this.getStats());
  }
}
