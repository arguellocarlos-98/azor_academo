import { z } from 'zod';

// Cada detalle de la malla (materia asignada a un docente).
const detalleMallaSchema = z.object({
  codigoMateria: z
    .number({ error: 'codigoMateria requerido' })
    .int('codigoMateria inválido')
    .positive('codigoMateria inválido'),
  codigoDocente: z
    .number({ error: 'codigoDocente inválido' })
    .int('codigoDocente inválido')
    .positive('codigoDocente inválido')
    .nullish(),
});

export const crearMallaSchema = z.object({
  codigoCarrera: z
    .number({ error: 'codigoCarrera requerido' })
    .int('codigoCarrera inválido')
    .positive('codigoCarrera inválido'),
  codigoCurso: z
    .number({ error: 'codigoCurso requerido' })
    .int('codigoCurso inválido')
    .positive('codigoCurso inválido'),
  cursoLectivo: z
    .number({ error: 'cursoLectivo requerido' })
    .int('cursoLectivo inválido')
    .min(1901, 'cursoLectivo fuera de rango')
    .max(2155, 'cursoLectivo fuera de rango'),
  detalles: z
    .array(detalleMallaSchema, { error: 'detalles requerido' })
    .min(1, 'Debe incluir al menos un detalle'),
});

// Detalle dentro del editar: si trae codigoDetalleMalla se actualiza; si no, se inserta.
const detalleEdicionSchema = z.object({
  codigoDetalleMalla: z
    .number({ error: 'codigoDetalleMalla inválido' })
    .int('codigoDetalleMalla inválido')
    .positive('codigoDetalleMalla inválido')
    .optional(),
  codigoMateria: z
    .number({ error: 'codigoMateria inválido' })
    .int('codigoMateria inválido')
    .positive('codigoMateria inválido')
    .optional(),
  codigoDocente: z
    .number({ error: 'codigoDocente inválido' })
    .int('codigoDocente inválido')
    .positive('codigoDocente inválido')
    .nullish(),
  estadoDetalleMalla: z.boolean().optional(),
});

export const editarMallaSchema = z.object({
  codigoCarrera: z.number().int().positive().optional(),
  codigoCurso: z.number().int().positive().optional(),
  cursoLectivo: z.number().int().min(1901).max(2155).optional(),
  estadoMalla: z.boolean().optional(),
  detalles: z.array(detalleEdicionSchema).optional(),
});
