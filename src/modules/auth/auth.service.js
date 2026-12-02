import { randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';
import { AppError } from '../../errors/index.js';
import { authRepo } from './auth.repository.js';
import { mapUsuarioLogin } from './auth.mapper.js';
import { generateAccessToken, generateRefreshToken, sha256 } from '../../security/token.js';
import { hashPassword, verifyPassword } from '../../security/password.js';

const DEFAULT_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

// Hash dummy para igualar el tiempo de respuesta cuando el usuario no existe,
// evitando filtrar qué logins están registrados (timing attack).
const DUMMY_HASH = await hashPassword('dummy-password-for-timing');

/**
 * Convierte una duración tipo "7d", "30d", "15m", "1h", "90s", "1w" a milisegundos.
 * Si el formato no es reconocible, usa 7 días por defecto.
 */
function parseDurationMs(value) {
  const match = /^(\d+)\s*(s|m|h|d|w)$/i.exec(String(value ?? '').trim());
  if (!match) return DEFAULT_REFRESH_MS;
  const factors = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 };
  return Number(match[1]) * factors[match[2].toLowerCase()];
}

/** Fecha de expiración del refresh token en formato DATETIME (UTC). */
function getRefreshExpiresAt() {
  const ms = parseDurationMs(env.jwt.refreshExpiresIn);
  return new Date(Date.now() + ms).toISOString().slice(0, 19).replace('T', ' ');
}

export const authService = {
  async login(nicknameUsuario, passwordUsuario) {
    const { found, data: user } = await authRepo.obtenerUsuarioPorLogin(nicknameUsuario);

    if (!found) {
      // Quemamos tiempo de cómputo comparable al caso "usuario existe".
      await verifyPassword(passwordUsuario, DUMMY_HASH);
      throw new AppError('Credenciales inválidas', 401);
    }

    const passwordOk = await verifyPassword(passwordUsuario, user.passwordUsuario);
    if (!passwordOk) throw new AppError('Credenciales inválidas', 401);

    if (user.estadoUsuario !== 1) throw new AppError('Usuario inactivo', 403);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const familyId = randomUUID();

    // En BD solo se guarda el hash SHA-256 del refresh token.
    await authRepo.insertarRefreshToken(
      sha256(refreshToken),
      user.codigoUsuario,
      familyId,
      getRefreshExpiresAt(),
    );

    return {
      accessToken,
      refreshToken,
      usuario: mapUsuarioLogin(user),
    };
  },

  async refresh(refreshToken) {
    const tokenHash = sha256(refreshToken);

    const { found, data: tokenRow } = await authRepo.obtenerRefreshToken(tokenHash);
    if (!found) throw new AppError('Refresh token inválido o revocado', 401);

    // REUSO detectado: el token ya fue rotado/usado antes.
    // Cerramos toda la familia (sesión comprometida) y rechazamos.
    if (tokenRow.revoked) {
      await authRepo.revocarFamilia(tokenRow.family_id);
      throw new AppError('Se detectó un reuso del token. Sesión cerrada.', 401);
    }

    // Expirado: el refresh token superó su vigencia.
    // Comparación lexicográfica (ambos en formato "YYYY-MM-DD HH:MM:SS" UTC)
    // para evitar problemas de zona horaria con dateStrings.
    const nowUtc = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (tokenRow.expires_at && tokenRow.expires_at < nowUtc) {
      await authRepo.borrarRefreshToken(tokenHash);
      throw new AppError('Refresh token expirado', 401);
    }

    // Re-validamos que el usuario siga existiendo y activo antes de re-emitir.
    const { found: userFound, data: user } = await authRepo.obtenerUsuarioPorId(tokenRow.codigoUsuario);
    if (!userFound) throw new AppError('Usuario no encontrado', 401);
    if (user.estadoUsuario !== 1) throw new AppError('Usuario inactivo', 403);

    // Rotación atómica: marcar el token como usado.
    // Si affectedRows !== 1 hubo una carrera o reuso concurrente -> revocamos la familia.
    const { affectedRows } = await authRepo.marcarRefreshTokenUsado(tokenHash);
    if (affectedRows !== 1) {
      await authRepo.revocarFamilia(tokenRow.family_id);
      throw new AppError('Refresh token inválido o revocado', 401);
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken();

    // El nuevo token mantiene la misma familia (family_id) que el original.
    await authRepo.insertarRefreshToken(
      sha256(newRefreshToken),
      user.codigoUsuario,
      tokenRow.family_id,
      getRefreshExpiresAt(),
    );

    return { accessToken, refreshToken: newRefreshToken };
  },

  async logout(refreshToken) {
    // Idempotente: si el token no existe, no pasa nada.
    await authRepo.borrarRefreshToken(sha256(refreshToken));
  },

  async forzarRelogin(codigoUsuario) {
    await authRepo.borrarRefreshTokensPorUsuario(codigoUsuario);
  },
};
