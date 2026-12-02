import mysql from 'mysql2/promise';
import { env } from './env.js';
import { logger, PoolMonitor } from '../utils/logger.js';

const pool = mysql.createPool({
  host:     env.db.host,
  port:     env.db.port,
  user:     env.db.user,
  password: env.db.password,
  database: env.db.name,
  connectionLimit: env.db.connectionLimit,
  waitForConnections: env.db.waitForConnections,
  queueLimit: env.db.queueLimit,
  enableKeepAlive: env.db.enableKeepAlive,
  dateStrings: true,
  timezone:   'Z',
});

export const poolMonitor = new PoolMonitor(pool);

pool.on('error', (err) => {
  logger.error('❌ Pool error no manejado', {
    code: err.code,
    errno: err.errno,
    message: err.message,
  });
});

pool.on('enqueue', () => {
  logger.warn('⚠️  Pool en espera - todas las conexiones ocupadas');
});

export async function connectDB() {
  try {
    const conn = await pool.getConnection();
    const line = '─'.repeat(70);
    console.log(`\x1b[36m${line}\x1b[0m`);
    logger.info(`✅ MySQL conectado — ${env.db.host}:${env.db.port}/${env.db.name}`);
    conn.release();
  } catch (err) {
    logger.error('❌ Error conectando a MySQL', {
      code: err.code,
      errno: err.errno,
      message: err.message,
    });
    process.exit(1);
  }
}

export async function closeDBPool() {
  try {
    await pool.end();
    logger.info('✅ Pool de conexiones cerrado correctamente');
  } catch (err) {
    logger.error('❌ Error cerrando pool', { message: err.message });
  }
}

export default pool;