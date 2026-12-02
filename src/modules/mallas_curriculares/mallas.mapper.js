/**
 * Mapeos del módulo de mallas_curriculares.
 * Transforman filas de la BD (nombres del esquema) al formato de la API.
 */

/** Fila de BD (mallas_curriculares) -> objeto de respuesta. */
export function mapMalla(row) {
    return {
        codigoMalla: row.codigoMalla,
        codigoCarrera: row.codigoCarrera,
        codigoCurso: row.codigoCurso,
        cursoLectivo: row.cursoLectivo,
        estadoMalla: row.estadoMalla === 1,
        fechaInsercion: row.fechaInsercion,
        fechaEdicion: row.fechaEdicion,
        fechaEliminacion: row.fechaEliminacion,
    };
}

/** Fila de BD (detalles_mallas) -> objeto de respuesta. */
export function mapDetalleMalla(row) {
    return {
        codigoDetalleMalla: row.codigoDetalleMalla,
        codigoMalla: row.codigoMalla,
        codigoDocente: row.codigoDocente,
        codigoMateria: row.codigoMateria,
        estadoDetalleMalla: row.estadoDetalleMalla === 1,
        fechaInsercion: row.fechaInsercion,
    };
}
