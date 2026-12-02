import { queryList, querySingle, queryExec, withTransaction } from '../../db/repository.js';
import { q } from './mallas.queries.js';

// Columnas editables del UPDATE dinámico de la cabecera. Al venir de esta lista
// fija (no del cliente), no hay riesgo de inyección SQL por nombre de columna.
const COLUMNAS_EDITABLES_MALLA = new Set([
    'codigoCarrera',
    'codigoCurso',
    'cursoLectivo',
]);

// Columnas editables del UPDATE dinámico de un detalle.
const COLUMNAS_EDITABLES_DETALLE = new Set([
    'codigoMateria',
    'codigoDocente',
    'estadoDetalleMalla',
]);

export const mallaRepo = {
    listar() {
        const sql = `${q.seleccionMallas} ORDER BY codigoMalla DESC`;
        return queryList(sql, []);
    },

    obtener(codigoMalla) {
        return querySingle(q.obtenerMalla, [codigoMalla]);
    },

    obtenerDetalles(codigoMalla) {
        return queryList(q.obtenerMallaDetalles, [codigoMalla]);
    },

    /**
     * Inserta una malla curricular y sus detalles dentro de una única transacción.
     * Primero inserta la cabecera (mallas_curriculares), captura el codigoMalla
     * generado por el AUTO_INCREMENT y lo usa para insertar cada detalle.
     * Si algún detalle falla, se revierte todo (no queda cabecera huérfana).
     */
    insertar(datos) {
        return withTransaction(async (conn) => {
            // 1) Cabecera -> devuelve insertId (el codigoMalla)
            const cabecera = await queryExec(q.insertarMalla, [
                datos.codigoCarrera,
                datos.codigoCurso,
                datos.cursoLectivo,
                datos.usuarioInsercion ?? null,
            ], conn);

            const codigoMalla = cabecera.insertId;

            // 2) Detalles -> misma conexión (misma transacción)
            for (const detalle of datos.detalles) {
                await queryExec(q.insertarMallaDetalle, [
                    codigoMalla,
                    detalle.codigoDocente ?? null,
                    detalle.codigoMateria ?? null,
                    datos.usuarioInsercion ?? null,
                ], conn);
            }

            // 3) Resultado para el controller
            return { codigoMalla, totalDetalles: datos.detalles.length };
        });
    },

    /**
     * Edita la cabecera (parcial) y/o los detalles, en una única transacción.
     *
     * `campos` solo trae las columnas presentes en el payload:
     *   - codigoCarrera / codigoCurso / cursoLectivo: edición normal -> fechaEdicion/usuarioEdicion.
     *   - estadoMalla (0/1): auditoría condicional
     *       estado 1 (activar)   -> fechaEdicion/usuarioEdicion
     *       estado 0 (anular)    -> fechaEliminacion/usuarioEliminacion
     *
     * `detalles`: cada elemento se actualiza si trae codigoDetalleMalla, o se
     * inserta como detalle nuevo si no lo trae.
     */
    actualizar(codigoMalla, campos, detalles, usuarioSesion) {
        return withTransaction(async (conn) => {
            // ---- Cabecera ----
            const sets = [];
            const params = [];

            for (const [col, val] of Object.entries(campos)) {
                if (!COLUMNAS_EDITABLES_MALLA.has(col)) continue;
                sets.push(`\`${col}\` = ?`);
                params.push(val);
            }

            if ('estadoMalla' in campos) {
                const estado = campos.estadoMalla;
                sets.push(
                    '`estadoMalla` = ?',
                    '`fechaEdicion` = CASE WHEN ? = 1 THEN NOW() ELSE `fechaEdicion` END',
                    '`fechaEliminacion` = CASE WHEN ? = 0 THEN NOW() ELSE `fechaEliminacion` END',
                    '`usuarioEdicion` = CASE WHEN ? = 1 THEN ? ELSE `usuarioEdicion` END',
                    '`usuarioEliminacion` = CASE WHEN ? = 0 THEN ? ELSE `usuarioEliminacion` END',
                );
                params.push(estado, estado, estado, estado, usuarioSesion ?? null, estado, usuarioSesion ?? null);
            } else if (sets.length > 0) {
                sets.push('`fechaEdicion` = NOW()', '`usuarioEdicion` = ?');
                params.push(usuarioSesion ?? null);
            }

            if (sets.length > 0) {
                const sql = `UPDATE mallas_curriculares SET ${sets.join(', ')} WHERE \`codigoMalla\` = ?`;
                params.push(codigoMalla);
                await queryExec(sql, params, conn);
            }

            // ---- Detalles ----
            for (const detalle of detalles) {
                if (detalle.codigoDetalleMalla !== undefined && detalle.codigoDetalleMalla !== null) {
                    // Actualizar detalle existente (solo columnas presentes en el payload)
                    const dSets = [];
                    const dParams = [];
                    for (const [col, val] of Object.entries(detalle)) {
                        if (!COLUMNAS_EDITABLES_DETALLE.has(col) || val === undefined) continue;
                        dSets.push(`\`${col}\` = ?`);
                        dParams.push(val);
                    }
                    if (dSets.length === 0) continue;
                    const dSql = `UPDATE detalles_mallas SET ${dSets.join(', ')} WHERE \`codigoDetalleMalla\` = ? AND \`codigoMalla\` = ?`;
                    dParams.push(detalle.codigoDetalleMalla, codigoMalla);
                    await queryExec(dSql, dParams, conn);
                } else {
                    // Insertar detalle nuevo
                    await queryExec(q.insertarMallaDetalle, [
                        codigoMalla,
                        detalle.codigoDocente ?? null,
                        detalle.codigoMateria ?? null,
                        usuarioSesion ?? null,
                    ], conn);
                }
            }

            return { codigoMalla };
        });
    },
};
