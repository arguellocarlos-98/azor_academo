import { usuariosService } from './usuarios.service.js';
import { AppError } from '../../errors/index.js';
import { crearUsuarioSchema, actualizarUsuarioSchema } from './usuarios.schemas.js';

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

function parseCodigoUsuario(raw) {
  const codigoUsuario = Number(raw);
  if (!Number.isInteger(codigoUsuario) || codigoUsuario <= 0) {
    throw new AppError('codigoUsuario inválido', 400);
  }
  return codigoUsuario;
}

/** Extrae el codigoUsuario del token autenticado (para auditoría). */
function codigoSesion(req) {
  const sub = req.user?.sub;
  return sub !== undefined && sub !== null ? Number(sub) : null;
}

export const usuariosController = {
  async listar(req, res, next) {
    try {
      let sucursal;
      const sucursalRaw = req.query.sucursal;
      if (sucursalRaw !== undefined && sucursalRaw !== '') {
        const n = Number(sucursalRaw);
        if (Number.isInteger(n) && n > 0) sucursal = n;
      }

      const filtro = req.query.filtro ? String(req.query.filtro).trim() : undefined;

      const data = await usuariosService.listar({ sucursal, filtro });
      res.json({ estado: true, found: data.length > 0, data });
    } catch (err) {
      next(err);
    }
  },

  async mostrar(req, res, next) {
    try {
      const codigoUsuario = parseCodigoUsuario(req.params.codigoUsuario);
      const data = await usuariosService.mostrar(codigoUsuario);
      res.json({ estado: true, found: true, data });
    } catch (err) {
      next(err);
    }
  },

  async crear(req, res, next) {
    try {
      const payload = parse(crearUsuarioSchema, req.body);
      const data = await usuariosService.crear(payload, codigoSesion(req));
      res.status(201).json({ estado: true, found: true, ...data });
    } catch (err) {
      next(err);
    }
  },

  async editar(req, res, next) {
    try {
      const codigoUsuario = parseCodigoUsuario(req.params.codigoUsuario);
      const payload = parse(actualizarUsuarioSchema, req.body);
      await usuariosService.editar(codigoUsuario, payload, codigoSesion(req));
      res.json({ estado: true, found: true });
    } catch (err) {
      next(err);
    }
  },
};
