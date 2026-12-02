import { Router } from 'express';
import { authorize } from '../../middlewares/auth.middleware.js';
import { usuariosController } from './usuarios.controller.js';

// Cargo con permiso para crear/editar usuarios.
// Ajustar al valor real de Usuarios.cargoUsuario si difiere.
const CARGO_ADMIN = 'Administrador';

const router = Router();

router.get('/', usuariosController.listar);
router.get('/:codigoUsuario', usuariosController.mostrar);
router.post('/', authorize(CARGO_ADMIN), usuariosController.crear);
router.put('/:codigoUsuario', authorize(CARGO_ADMIN), usuariosController.editar);

export default router;
