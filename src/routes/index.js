import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import authRoutes from '../modules/auth/auth.routes.js';
import usuariosRoutes from '../modules/usuarios/usuarios.routes.js';
import mallasRoutes from '../modules/mallas_curriculares/mallas.routes.js';

const router = Router();

// Rutas públicas — no necesitan token
router.use('/auth', authRoutes);

// Rutas protegidas — el middleware se aplica solo a las rutas que lo necesitan
router.use('/usuarios', authenticate, usuariosRoutes);
router.use('/mallas', authenticate, mallasRoutes);

export default router;