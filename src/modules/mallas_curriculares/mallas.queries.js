/**
 * Consultas SQL parametrizadas del módulo de mallas_curriculares.
 * Nombres alineados con el esquema real (ver sql/mallas_curriculares.sql).
 */

export const q = {

    /**@params codigoCarrera,codigoCurso,cursoLectivo,usuarioInsercion */
    insertarMalla: `INSERT INTO mallas_curriculares(codigoCarrera,codigoCurso,cursoLectivo,usuarioInsercion) VALUES (?,?,?,?);`,

    /**@params codigoMalla,codigoDocente,codigoMateria,usuarioInsercion */
    insertarMallaDetalle: `INSERT INTO detalles_mallas(codigoMalla,codigoDocente,codigoMateria,usuarioInsercion) VALUES (?,?,?,?);`,

    /**
     * Base SELECT del listado de mallas (solo cabecera).
     * El ORDER BY se agrega dinámicamente en el repository.
     */
    seleccionMallas: `
        SELECT
            codigoMalla,
            codigoCarrera,
            codigoCurso,
            cursoLectivo,
            estadoMalla,
            fechaInsercion,
            fechaEdicion,
            fechaEliminacion
        FROM mallas_curriculares
    `,

    /**@params codigoMalla */
    obtenerMalla: `
        SELECT
            codigoMalla,
            codigoCarrera,
            codigoCurso,
            cursoLectivo,
            estadoMalla,
            fechaInsercion,
            fechaEdicion,
            fechaEliminacion
        FROM mallas_curriculares
        WHERE codigoMalla = ?
        LIMIT 1;
    `,

    /**@params codigoMalla */
    obtenerMallaDetalles: `
        SELECT
            codigoDetalleMalla,
            codigoMalla,
            codigoDocente,
            codigoMateria,
            estadoDetalleMalla,
            fechaInsercion
        FROM detalles_mallas
        WHERE codigoMalla = ?
        ORDER BY codigoDetalleMalla ASC;
    `,
};
