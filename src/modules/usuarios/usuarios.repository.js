import { queryList, querySingle, queryExec } from '../../db/repository.js';
import { q } from './usuarios.queries.js';

// Columnas editables del UPDATE dinámico. Al venir de esta lista fija (no del
// cliente), no hay riesgo de inyección SQL por nombres de columna.
const COLUMNAS_EDITABLES = new Set([
  'codigoSucursal_Usuario',
  'proyectoUsuario',
  'nombreUsuario',
  'cargoUsuario',
  'loginUsuario',
  'claveUsuario',
  'imagenUsuario',
  'condicionUsuario',
]);

/** Construye el WHERE y sus parámetros a partir de los filtros de listado. */
function buildFiltros({ sucursal, filtro } = {}) {
  const where = [];
  const params = [];

  if (sucursal !== undefined && sucursal !== null && sucursal !== '') {
    where.push('u.codigoSucursal_Usuario = ?');
    params.push(sucursal);
  }

  if (filtro) {
    const like = `%${filtro}%`;
    where.push('(u.nombreUsuario LIKE ? OR u.loginUsuario LIKE ? OR u.cargoUsuario LIKE ?)');
    params.push(like, like, like);
  }

  return {
    where: where.length ? `WHERE ${where.join(' AND ')}` : '',
    params,
  };
}

export const usuariosRepo = {
  listar({ sucursal, filtro }) {
    const { where, params } = buildFiltros({ sucursal, filtro });
    const sql = `${q.seleccionUsuarios} ${where} ORDER BY u.codigoUsuario DESC`;
    return queryList(sql, params);
  },

  obtener(codigoUsuario) {
    return querySingle(q.obtenerUsuario, [codigoUsuario]);
  },

  existeLogin(loginUsuario) {
    return querySingle(q.obtenerPorLogin, [loginUsuario]);
  },

  existeLoginExcluyendo(loginUsuario, codigoUsuario) {
    return querySingle(q.obtenerPorLoginExcluyendo, [loginUsuario, codigoUsuario]);
  },

  insertar(datos) {
    return queryExec(q.insertarUsuario, [
      datos.codigoFacultad,
      datos.cinUsuario ?? null, 
      datos.razonSocial ?? null,
      datos.telefonoUsuario ?? null,
      datos.direccionUsuario ?? null,
      datos.correoUsuario ?? null,
      datos.nicknameUsuario,
      datos.passwordUsuario,
      datos.cargoUsuario,
      datos.usuarioInsercion
    ]);
  },

  /**
   * UPDATE parcial: actualiza solo las columnas presentes en `campos`.
   * Si viene `condicionUsuario`, aplica auditoría condicional:
   *   - estado 1 (activar)    -> fechaEdicion / usuarioEdicion
   *   - estado 0 (desactivar) -> fechaEliminacion / usuarioEliminacion
   */
  actualizar(codigoUsuario, campos, usuarioSesion) {
    const sets = [];
    const params = [];

    for (const [col, val] of Object.entries(campos)) {
      if (!COLUMNAS_EDITABLES.has(col)) continue;
      sets.push(`\`${col}\` = ?`);
      params.push(val);
    }

    if (sets.length === 0) {
      return { found: false, affectedRows: 0, insertId: null };
    }

    if ('condicionUsuario' in campos) {
      const estado = campos.condicionUsuario;
      sets.push(
        '`fechaEdicion` = CASE WHEN ? = 1 THEN NOW() ELSE `fechaEdicion` END',
        '`fechaEliminacion` = CASE WHEN ? = 0 THEN NOW() ELSE `fechaEliminacion` END',
        '`usuarioEdicion` = CASE WHEN ? = 1 THEN ? ELSE `usuarioEdicion` END',
        '`usuarioEliminacion` = CASE WHEN ? = 0 THEN ? ELSE `usuarioEliminacion` END',
      );
      params.push(estado, estado, estado, usuarioSesion ?? null, estado, usuarioSesion ?? null);
    } else {
      sets.push('`fechaEdicion` = NOW()', '`usuarioEdicion` = ?');
      params.push(usuarioSesion ?? null);
    }

    const sql = `UPDATE \`Usuarios\` SET ${sets.join(', ')} WHERE \`codigoUsuario\` = ?`;
    params.push(codigoUsuario);

    return queryExec(sql, params);
  },
};
