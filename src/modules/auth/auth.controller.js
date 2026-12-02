import { authService } from './auth.service.js';
import { AppError } from '../../errors/index.js';
import { loginSchema, refreshSchema, logoutSchema } from './auth.schemas.js';

/**
 * Valida el body con un schema zod y devuelve los datos parseados.
 * Lanza AppError(400) con el detalle de los campos inválidos.
 */
function parse(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      campo: issue.path.join('.'),
      mensaje: issue.message,
    }));
    throw new AppError('Datos de entrada inválidos', 400, details);
  }
  return result.data;
}

export const authController = {
  async login(req, res, next) {
    try {
      const { nicknameUsuario, passwordUsuario } = parse(loginSchema, req.body);
      const data = await authService.login(nicknameUsuario, passwordUsuario);
      res.json({ estado: true, found: true, data });
    } catch (err) {
      next(err);
    }
  },

  async refresh(req, res, next) {
    try {
      const { refreshToken } = parse(refreshSchema, req.body);
      const data = await authService.refresh(refreshToken);
      res.json({ estado: true, found: true, data });
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      const { refreshToken } = parse(logoutSchema, req.body);
      await authService.logout(refreshToken);
      res.json({ estado: true, found: true, data: null });
    } catch (err) {
      next(err);
    }
  },

  async forzarRelogin(req, res, next) {
    try {
      const { codigoUsuario } = req.body;
      await authService.forzarRelogin(codigoUsuario);
      res.json({ estado: true, found: true, data: null });
    } catch (error) {
      next(error);
    }
  },
};
