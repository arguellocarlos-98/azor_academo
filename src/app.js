import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

const app = express();

app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(cors({ origin: env.cors.origins }));

app.get('/health', (_req, res) => {
  res.json({ estado: true, found: true, data: { env: env.nodeEnv, ts: new Date().toISOString() } });
});

app.use('/api', apiRoutes);

// Siempre al final — el orden importa
app.use(notFoundHandler); // Rutas no encontradas
app.use(errorHandler);    // Todos los errores

export default app;