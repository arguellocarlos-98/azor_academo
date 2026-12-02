import { toArray } from '../../utils/converters.js';

/**
 * Mapeos del módulo de usuarios.
 * Transforman filas de la BD (nombres del esquema) al formato de la API y viceversa.
 */

/** Fila de BD (Usuarios + Sucursales) -> objeto de respuesta. */
export function mapUsuario(row) {
  return {
    codigoUsuario: row.codigoUsuario,
    codigoSucursal: row.codigoSucursal_Usuario,
    nombreSucursal: row.nombreSucursal,
    proyectoUsuario: toArray(row.proyectoUsuario),
    nombreUsuario: row.nombreUsuario,
    cargoUsuario: row.cargoUsuario,
    loginUsuario: row.loginUsuario,
    imagenUsuario: row.imagenUsuario,
    condicionUsuario: row.condicionUsuario === 1
  };
}
