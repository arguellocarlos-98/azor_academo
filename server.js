import app from './src/app.js';
import { env } from './src/config/env.js';
import { connectDB, closeDBPool, poolMonitor } from './src/config/db.js';
import { logger } from './src/utils/logger.js';

// Conectamos a la BD antes de empezar a escuchar
await connectDB();

const server = app.listen(env.port, () => {
  const line = '─'.repeat(70);
  logger.info(`🚀 Servidor HTTP  │ \x1b[1m\x1b[4mhttp://localhost:${env.port}\x1b[0m`);
  logger.info(`🌐 Entorno        │ \x1b[33m${env.nodeEnv}\x1b[0m`);
  console.log(`\x1b[36m${line}\x1b[0m\n`);
});

// Cierre graceful: terminamos conexiones activas antes de salir
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, async () => {
    logger.info(`${signal} recibido, cerrando...`);

    // Log de estadísticas antes de cerrar
    poolMonitor.logStats();

    // Detener servidor
    server.close(async () => {
      try {
        // Cerrar pool de conexiones
        await closeDBPool();
        logger.info('Aplicacion cerrada correctamente');
        process.exit(0);
      } catch (err) {
        logger.error('Error durante cierre', { message: err.message });
        process.exit(1);
      }
    });

    // Timeout de 10 segundos para cerrar
    setTimeout(() => {
      logger.error('Timeout al cerrar la aplicacion, forzando salida');
      process.exit(1);
    }, 10000);
  });
}

// Manejar excepciones no capturadas
process.on('uncaughtException', (err) => {
  logger.error('Excepcion no capturada', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Promesa rechazada no manejada', {
    reason: reason instanceof Error ? reason.message : String(reason),
    promise: String(promise),
  });
  process.exit(1);
});