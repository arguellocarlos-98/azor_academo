import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from './auth.controller.js';

const router = Router();

// Protección anti fuerza bruta solo en el endpoint de login.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  limit: 10,                // máx 10 intentos por IP
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      estado: false,
      message: 'Demasiados intentos de inicio de sesión. Intenta de nuevo más tarde.',
    });
  },
});

// Públicas
router.post('/login', loginLimiter, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

export default router;
