import { scrypt as _scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(_scrypt);

const KEYLEN = 64;
// Parámetros recomendados por OWASP: N=2^17 (131072), r=8, p=1.
// Con N=131072 el consumo de memoria es ~128 MiB, por eso hay que subir maxmem
// (el default de Node es 32 MiB y lanzaría error).
const OPTIONS = { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

/**
 * Genera el hash de una contraseña con scrypt.
 * Formato autocontenido: scrypt$N$r$p$salt$hash (salt y hash en base64url).
 * Al guardar los parámetros en el propio hash, se pueden subir en el futuro
 * sin romper los hashes existentes.
 *
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEYLEN, OPTIONS);
  return [
    'scrypt',
    OPTIONS.N,
    OPTIONS.r,
    OPTIONS.p,
    salt.toString('base64url'),
    hash.toString('base64url'),
  ].join('$');
}

/**
 * Verifica una contraseña contra un hash generado por hashPassword.
 * Devuelve false si el formato no es válido o la contraseña no coincide.
 *
 * @param {string} password
 * @param {string} stored
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, stored) {
  try {
    const [scheme, N, r, p, saltB64, hashB64] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;

    const salt = Buffer.from(saltB64, 'base64url');
    const expected = Buffer.from(hashB64, 'base64url');
    const actual = await scrypt(password, salt, expected.length, {
      N: Number(N),
      r: Number(r),
      p: Number(p),
      maxmem: 256 * 1024 * 1024,
    });

    // Comparación en tiempo constante para evitar timing attacks.
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
