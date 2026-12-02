import { mallaService } from './mallas.service.js';
import { AppError } from '../../errors/index.js';
import { crearMallaSchema, editarMallaSchema } from './mallas.schemas.js';

/** Valida el body con un schema zod y devuelve los datos parseados. */
function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError(
      'Datos de entrada inválidos',
      400,
      result.error.issues.map((issue) => ({
        campo: issue.path.join('.'),
        mensaje: issue.message,
      })),
    );
  }
  return result.data;
}

function parseCodigoMalla(raw) {
  const codigoMalla = Number(raw);
  if (!Number.isInteger(codigoMalla) || codigoMalla <= 0) {
    throw new AppError('codigoMalla inválido', 400);
  }
  return codigoMalla;
}

/** Extrae el codigoUsuario del token autenticado (para auditoría). */
function codigoSesion(req) {
  const sub = req.user?.sub;
  return sub !== undefined && sub !== null ? Number(sub) : null;
}

export const mallaController = {
  async listar(req, res, next) {
    try {
      const data = await mallaService.listar();
      res.json({ estado: true, found: data.length > 0, data });
    } catch (err) {
      next(err);
    }
  },

  async mostrar(req, res, next) {
    try {
      const codigoMalla = parseCodigoMalla(req.params.codigoMalla);
      const data = await mallaService.mostrar(codigoMalla);
      res.json({ estado: true, found: true, data });
    } catch (err) {
      next(err);
    }
  },

  async crear(req, res, next) {
    try {
      const payload = parse(crearMallaSchema, req.body);
      const data = await mallaService.crear(payload, codigoSesion(req));
      res.status(201).json({ estado: true, found: true, ...data });
    } catch (err) {
      next(err);
    }
  },

  async editar(req, res, next) {
    try {
      const codigoMalla = parseCodigoMalla(req.params.codigoMalla);
      const payload = parse(editarMallaSchema, req.body);
      await mallaService.editar(codigoMalla, payload, codigoSesion(req));
      res.json({ estado: true, found: true });
    } catch (err) {
      next(err);
    }
  },
};
