import { AppError } from '../../errors/index.js';
import { mallaRepo } from './mallas.repository.js';
import { mapMalla, mapDetalleMalla } from './mallas.mapper.js';
import { toCondicion } from '../../utils/converters.js';

export const mallaService = {
    async listar() {
        const { data } = await mallaRepo.listar();
        return data.map(mapMalla);
    },

    async mostrar(codigoMalla) {
        const { found, data } = await mallaRepo.obtener(codigoMalla);
        if (!found) throw new AppError('Malla no encontrada', 404);

        const { data: detalles } = await mallaRepo.obtenerDetalles(codigoMalla);

        return {
            ...mapMalla(data),
            detalles: detalles.map(mapDetalleMalla),
        };
    },

    /**
     * Crea una malla curricular con sus detalles.
     * `usuarioSesion` (codigoUsuario del token) queda registrado en usuarioInsercion.
     */
    async crear(payload, usuarioSesion) {
        return mallaRepo.insertar({
            codigoCarrera: payload.codigoCarrera,
            codigoCurso: payload.codigoCurso,
            cursoLectivo: payload.cursoLectivo,
            detalles: payload.detalles,
            usuarioInsercion: usuarioSesion,
        });
    },

    /**
     * Edita la cabecera (parcial) y/o los detalles.
     * `estadoMalla` permite anular/reactivar la malla; `estadoDetalleMalla`
     * hace lo mismo con cada detalle.
     */
    async editar(codigoMalla, payload, usuarioSesion) {
        const { found } = await mallaRepo.obtener(codigoMalla);
        if (!found) throw new AppError('Malla no encontrada', 404);

        const campos = {};
        if (payload.codigoCarrera !== undefined) campos.codigoCarrera = payload.codigoCarrera;
        if (payload.codigoCurso !== undefined) campos.codigoCurso = payload.codigoCurso;
        if (payload.cursoLectivo !== undefined) campos.cursoLectivo = payload.cursoLectivo;
        if (payload.estadoMalla !== undefined) campos.estadoMalla = toCondicion(payload.estadoMalla);

        const detalles = [];
        for (const d of payload.detalles ?? []) {
            // Un detalle sin codigoDetalleMalla se inserta como nuevo -> requiere codigoMateria.
            if (d.codigoDetalleMalla === undefined && d.codigoMateria === undefined) {
                throw new AppError('Cada detalle nuevo debe incluir codigoMateria', 400);
            }
            detalles.push({
                codigoDetalleMalla: d.codigoDetalleMalla,
                codigoMateria: d.codigoMateria,
                codigoDocente: d.codigoDocente,
                estadoDetalleMalla: d.estadoDetalleMalla === undefined ? undefined : toCondicion(d.estadoDetalleMalla),
            });
        }

        if (Object.keys(campos).length === 0 && detalles.length === 0) {
            throw new AppError('No hay campos para actualizar', 400);
        }

        await mallaRepo.actualizar(codigoMalla, campos, detalles, usuarioSesion);
    },
};
