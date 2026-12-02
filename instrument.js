// Cargado ANTES de la app vía `node --import ./instrument.js`.
// Inicializa Sentry (errores, trazas, profiling y logs) para toda la aplicación.
import 'dotenv/config';
import { createRequire } from 'node:module';
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

const require = createRequire(import.meta.url);
const pkg = require('./package.json');

const isProduction = process.env.NODE_ENV === 'production';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  // Release por defecto desde package.json; sobreescribible con SENTRY_RELEASE
  // (p. ej. el SHA del commit en CI/CD).
  release: process.env.SENTRY_RELEASE || `${pkg.name}@${pkg.version}`,

  // Express y mysql2 ya se instrumentan por defecto en @sentry/node;
  // aquí añadimos profiling y captura de logs vía console.
  integrations: [
    nodeProfilingIntegration(),
    Sentry.consoleLoggingIntegration({ levels: ['log', 'warn', 'error'] }),
  ],

  // Tracing: 100% en local (para poder verificar); 10% en producción.
  tracesSampleRate: isProduction ? 0.1 : 1.0,

  // Profiling: 100% en local; 10% en producción.
  profileSessionSampleRate: isProduction ? 0.1 : 1.0,
  profileLifecycle: 'trace',
});
