import { toArray } from '../../utils/converters.js';

/**
 * Mapeos del módulo de autenticación.
 */

/** Fila de BD (Usuarios + Sucursales) -> objeto `usuario` de la respuesta de login. */
export function mapUsuarioLogin(user) {
  return {
    codigoUsuario: user.codigoUsuario,
    nicknameUsuario: user.nicknameUsuario,
    razonSocial: user.razonSocial,
    cargoUsuario: user.cargoUsuario,
    codigoFacultad: user.codigoFacultad,
    nombreFacultad: user.nombreFacultad,
    estadoUsuario: true,
  };
}
