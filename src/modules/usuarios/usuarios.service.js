import { AppError } from '../../errors/index.js';
import { hashPassword } from '../../security/password.js';
import { usuariosRepo } from './usuarios.repository.js';
import { mapUsuario } from './usuarios.mapper.js';
import { toSetString, toCondicion } from '../../utils/converters.js';

export const usuariosService = {
  async listar({ sucursal, filtro }) {
    const { data } = await usuariosRepo.listar({ sucursal, filtro });
    return data.map(mapUsuario);
  },

  async mostrar(codigoUsuario) {
    const { found, data } = await usuariosRepo.obtener(codigoUsuario);
    if (!found) throw new AppError('Usuario no encontrado', 404);
    return mapUsuario(data);
  },

  async crear(payload, usuarioSesion) {
    const { found: loginEnUso } = await usuariosRepo.existeLogin(payload.nicknameUsuario);
    if (loginEnUso) throw new AppError('El login ya está en uso', 409);

    const claveHash = await hashPassword(payload.passwordUsuario);

    const result = await usuariosRepo.insertar({
      codigoFacultad: payload.codigoFacultad,
      cinUsuario: payload.cinUsuario,
      razonSocial: payload.razonSocial,
      telefonoUsuario: payload.telefonoUsuario,
      direccionUsuario: payload.direccionUsuario,
      correoUsuario: payload.correoUsuario,
      nicknameUsuario: payload.nicknameUsuario,
      passwordUsuario: claveHash,
      cargoUsuario: payload.cargoUsuario,
      usuarioInsercion: usuarioSesion,
    });

    return { codigoUsuario: result.insertId };
  },

  async editar(codigoUsuario, payload, usuarioSesion) {
    const { found } = await usuariosRepo.obtener(codigoUsuario);
    if (!found) throw new AppError('Usuario no encontrado', 404);

    if (payload.loginUsuario !== undefined) {
      const { found: loginEnUso } = await usuariosRepo.existeLoginExcluyendo(payload.loginUsuario, codigoUsuario);
      if (loginEnUso) throw new AppError('El login ya está en uso', 409);
    }

    const campos = {};

    if (payload.loginUsuario !== undefined) campos.loginUsuario = payload.loginUsuario;
    if (payload.nombreUsuario !== undefined) campos.nombreUsuario = payload.nombreUsuario ?? null;
    if (payload.cargoUsuario !== undefined) campos.cargoUsuario = payload.cargoUsuario ?? null;
    if (payload.codigoSucursal !== undefined) campos.codigoSucursal_Usuario = payload.codigoSucursal ?? null;
    if (payload.proyectoUsuario !== undefined) campos.proyectoUsuario = toSetString(payload.proyectoUsuario);
    if (payload.imagenUsuario !== undefined) campos.imagenUsuario = payload.imagenUsuario ?? null;
    if (payload.condicionUsuario !== undefined) campos.condicionUsuario = toCondicion(payload.condicionUsuario);
    if (payload.claveUsuario) {
      campos.claveUsuario = await hashPassword(payload.claveUsuario);
    }

    if (Object.keys(campos).length === 0) {
      throw new AppError('No hay campos para actualizar', 400);
    }

    await usuariosRepo.actualizar(codigoUsuario, campos, usuarioSesion);
  },
};
