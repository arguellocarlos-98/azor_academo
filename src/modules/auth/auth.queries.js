/**
 * Consultas SQL parametrizadas del módulo de autenticación.
 *
 * NOTA: los nombres de tablas/columnas se alinean con el esquema real
 * (ver sql/*.sql). Se usan placeholders `?` (prepared statements de mysql2):
 * nunca se concatenan valores, lo que evita inyección SQL.
 *
 * Tablas referenciadas:
 *  - `Usuarios`      (PK codigoUsuario; login=loginUsuario, clave=claveUsuario,
 *                     activo=condicionUsuario, rol=cargoUsuario, FK codigoSucursal_Usuario)
 *  - `Sucursales`    (PK codigoSucursal, nombre=nombreSucursal)
 *  - `refresh_tokens`(PK codigoToken, FK codigoUsuario)
 */
export const q = {
  /** Params: [nicknameUsuario] */
  obtenerUsuarioPorLogin: `
    SELECT
      u.codigoUsuario,
      u.nicknameUsuario,
      u.passwordUsuario,
      u.estadoUsuario,
      u.razonSocial,
      u.cargoUsuario,
      u.codigoFacultad,
      f.nombreFacultad
    FROM usuarios u
    LEFT JOIN facultades f ON f.codigoFacultad = u.codigoFacultad
    WHERE u.nicknameUsuario = ?
    LIMIT 1;
  `,

  /** Params: [codigoUsuario] */
  obtenerUsuarioPorId: `
    SELECT codigoUsuario, nicknameUsuario, estadoUsuario, cargoUsuario, codigoFacultad
    FROM usuarios
    WHERE codigoUsuario = ?
    LIMIT 1;
  `,

  /** Params: [tokenHash] */
  obtenerRefreshToken: `
    SELECT codigoUsuario, family_id, revoked, expires_at
    FROM refresh_tokens
    WHERE token_hash = ?
    LIMIT 1
  `,

  /** Params: [tokenHash] — rotación atómica: marca como usado solo si aún no lo estaba */
  marcarRefreshTokenUsado: `
    UPDATE refresh_tokens
    SET revoked = 1
    WHERE token_hash = ? AND revoked = 0
  `,

  /** Params: [familyId] — revoca toda la cadena de tokens de una sesión */
  revocarFamilia: `
    DELETE FROM refresh_tokens
    WHERE family_id = ?
  `,

  /** Params: [tokenHash, codigoUsuario, familyId, expiresAt] */
  insertarRefreshToken: `
    INSERT INTO refresh_tokens (token_hash, codigoUsuario, family_id, expires_at)
    VALUES (?, ?, ?, ?)
  `,

  /** Params: [tokenHash] */
  borrarRefreshToken: `
    DELETE FROM refresh_tokens
    WHERE token_hash = ?
  `,

  /** Params: [codigoUsuario] */
  borrarRefreshTokensPorUsuario: `
    DELETE FROM refresh_tokens
    WHERE codigoUsuario = ?
  `,
};
