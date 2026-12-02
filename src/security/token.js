import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'node:crypto';
import { env } from '../config/env.js';

/**
 * Hash SHA-256 en hexadecimal (64 chars). Se usa para guardar el refresh token
 * en la base de datos: nunca se persiste el token en claro.
 *
 * @param {string} value
 * @returns {string}
 */
export const sha256 = (value) => createHash('sha256').update(value).digest('hex');

/**
 * Access token: JWT firmado, de corta duración, con algoritmo y audiencia fijados.
 *
 * @param {{ codigoUsuario: number|string, loginUsuario: string, cargoUsuario: string }} user
 * @returns {string}
 */
export function generateAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.codigoUsuario),
      login: user.loginUsuario,
      cargo: user.cargoUsuario,
    },
    env.jwt.secret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwt.expiresIn,
      issuer: env.jwt.issuer,
      audience: env.jwt.audience,
    },
  );
}

/**
 * Refresh token: cadena opaca aleatoria (sin payload ni firma).
 * Se devuelve al cliente en claro y en BD solo se guarda su hash SHA-256.
 *
 * @returns {string}
 */
export function generateRefreshToken() {
  return randomBytes(32).toString('base64url');
}
