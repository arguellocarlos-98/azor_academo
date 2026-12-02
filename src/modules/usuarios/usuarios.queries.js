/**
 * Consultas SQL parametrizadas del módulo de usuarios.
 * Nombres alineados con el esquema real (ver sql/usuarios.sql, sql/sucursales.sql).
 */
export const q = {
  /**
   * Base SELECT (columnas + FROM/JOIN). El WHERE de filtros, ORDER y LIMIT/OFFSET
   * se agregan dinámicamente en el repository según los filtros de listado.
   */
  seleccionUsuarios: `
    SELECT
      codigoUsuario,
      u.codigoFacultad,
      f.nombreFacultad,
      u.cinUsuario,
      u.razonSocial,
      u.telefonoUsuario,
      u.direccionUsuario,
      u.correoUsuario,
      u.nicknameUsuario,
      u.passwordUsuario,
      u.cargoUsuario,
      u.estadoUsuario
    FROM
      usuarios u
    INNER JOIN facultades f ON f.codigoFacultad = u.codigoFacultad;
  `,

  /** Params: [codigoUsuario] */
  obtenerUsuario: `
    SELECT
      codigoUsuario,
      u.codigoFacultad,
      f.nombreFacultad,
      u.cinUsuario,
      u.razonSocial,
      u.telefonoUsuario,
      u.direccionUsuario,
      u.correoUsuario,
      u.nicknameUsuario,
      u.passwordUsuario,
      u.cargoUsuario,
      u.estadoUsuario
    FROM
      usuarios u
    INNER JOIN facultades f ON f.codigoFacultad = u.codigoFacultad
    WHERE u.codigoUsuario = ?
    LIMIT 1;
  `,

  /** Params: [loginUsuario] */
  obtenerPorLogin: `
    SELECT codigoUsuario
  FROM usuarios
    WHERE nicknameUsuario = ?
    LIMIT 1;
  `,

  /** Params: [loginUsuario, codigoUsuario] */
  obtenerPorLoginExcluyendo: `
    SELECT codigoUsuario
    FROM usuarios
    WHERE nicknameUsuario = ? AND codigoUsuario <> ?
    LIMIT 1;
  `,

  /** Params: [codigoFacultad,cinUsuario,razonSocial,telefonoUsuario,direccionUsuario,correoUsuario,nicknameUsuario,passwordUsuario,cargoUsuario,usuarioInsercion] */
  insertarUsuario: `
  insert into usuarios (codigoFacultad,cinUsuario,razonSocial,telefonoUsuario,direccionUsuario,correoUsuario,nicknameUsuario,passwordUsuario,cargoUsuario,usuarioInsercion)
  values (?,?,?,?,?,?,?,?,?,?);
  `,
};
