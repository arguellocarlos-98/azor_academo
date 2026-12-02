import { querySingle, queryExec } from '../../db/repository.js';
import { q } from './auth.queries.js';

export const authRepo = {
  obtenerUsuarioPorLogin(nicknameUsuario) {
    return querySingle(q.obtenerUsuarioPorLogin, [nicknameUsuario]);
  },

  obtenerUsuarioPorId(codigoUsuario) {
    return querySingle(q.obtenerUsuarioPorId, [codigoUsuario]);
  },

  obtenerRefreshToken(tokenHash) {
    return querySingle(q.obtenerRefreshToken, [tokenHash]);
  },

  insertarRefreshToken(tokenHash, usuarioId, familyId, expiresAt) {
    return queryExec(q.insertarRefreshToken, [tokenHash, usuarioId, familyId, expiresAt]);
  },

  marcarRefreshTokenUsado(tokenHash) {
    return queryExec(q.marcarRefreshTokenUsado, [tokenHash]);
  },

  revocarFamilia(familyId) {
    return queryExec(q.revocarFamilia, [familyId]);
  },

  borrarRefreshToken(tokenHash) {
    return queryExec(q.borrarRefreshToken, [tokenHash]);
  },

  borrarRefreshTokensPorUsuario(codigoUsuario) {
    return queryExec(q.borrarRefreshTokensPorUsuario, [codigoUsuario]);
  },
};
