import 'dotenv/config';

const required = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`❌ Variable de entorno requerida: ${key}`);
    process.exit(1);
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port:    parseInt(process.env.PORT) || 4541,
  db: {
    host:     process.env.DB_HOST,
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    name:     process.env.DB_NAME,
    
    // Pool configuration
    connectionLimit: parseInt(process.env.DB_POOL_LIMIT) || 10,
    waitForConnections: process.env.DB_WAIT_CONNECTIONS !== 'false',
    enableKeepAlive: process.env.DB_KEEP_ALIVE !== 'false',
    queueLimit: parseInt(process.env.DB_QUEUE_LIMIT) || 0,
  },

  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:4541'],
  },

  jwt: {
    secret:           process.env.JWT_SECRET,
    expiresIn:        process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
    issuer:           process.env.JWT_ISSUER || 'azor_academo',
    audience:         process.env.JWT_AUDIENCE || 'azor_academo-web',
  },

  // Logging & monitoring
  logLevel: process.env.LOG_LEVEL || 'info',
  enableQueryLogging: process.env.ENABLE_QUERY_LOGGING === 'true',
};