import { Router } from 'express';
import { authorize } from '../../middlewares/auth.middleware.js';
import { mallaController } from './mallas.controller.js';

// Cargo con permiso para crear/editar mallas curriculares.
// Ajustar al valor real de Usuarios.cargoUsuario si difiere.
const CARGO_ADMIN = 'Administrador';

const router = Router();

router.get('/', mallaController.listar);
router.get('/:codigoMalla', mallaController.mostrar);
router.post('/', authorize(CARGO_ADMIN), mallaController.crear);
router.put('/:codigoMalla', authorize(CARGO_ADMIN), mallaController.editar);

export default router;
