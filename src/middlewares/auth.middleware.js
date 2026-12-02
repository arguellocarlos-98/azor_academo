import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/index.js';

/**
 * Autentica una petición validando el access token (JWT) del header
 * `Authorization: Bearer <token>`. Adjunta el payload en `req.user`.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return next(new AppError('Token requerido', 401));
  }

  try {
    // Algoritmo, issuer y audience fijados: evita ataques de confusión de algoritmo.
    req.user = jwt.verify(token, env.jwt.secret, {
      algorithms: ['HS256'],
      issuer: env.jwt.issuer,
      audience: env.jwt.audience,
    });
    next();
  } catch {
    next(new AppError('Token inválido o expirado', 401));
  }
}

/**
 * Middleware de autorización por cargo (cargoUsuario).
 * Uso: router.get('/', authorize('Administrador', 'Supervisor'), handler)
 */
export function authorize(...cargos) {
  return (req, res, next) => {
    if (!cargos.includes(req.user?.cargo)) {
      return next(new AppError('No tienes permisos para esta acción', 403));
    }
    next();
  };
}
