import { z } from 'zod';

// Valores permitidos por el SET `proyectoUsuario` en la BD.
// Se mantiene como string libre para no romper si se agregan proyectos.
const proyectoUsuarioSchema = z.array(z.string().trim().min(1));

export const crearUsuarioSchema = z.object({
  codigoFacultad: z.number().int().positive().nullish(),
  cinUsuario: z.string().trim().max(85).nullish(),
  razonSocial: z.string().trim().max(85).nullish(),
  telefonoUsuario: z.string().trim().max(85).nullish(),
  direccionUsuario: z.string().trim().max(85).nullish(),
  correoUsuario: z.string().trim().max(85).nullish(),
  nicknameUsuario: z
    .string({ error: 'Login requerido' })
    .trim()
    .min(1, 'Login requerido')
    .max(45, 'Login demasiado largo'),
  passwordUsuario: z
    .string({ error: 'Contraseña requerida' })
    .min(1, 'Contraseña requerida')
    .max(128, 'Contraseña demasiado larga'),
  cargoUsuario: z.string().trim().max(45).nullish(),
  estadoUsuario: z.boolean().nullish(),
});

export const actualizarUsuarioSchema = z.object({
  loginUsuario: z.string().trim().min(1, 'Login requerido').max(45).optional(),
  claveUsuario: z.string().min(1, 'Contraseña requerida').max(128).optional(),
  nombreUsuario: z.string().trim().max(45).nullish(),
  cargoUsuario: z.string().trim().max(45).nullish(),
  codigoSucursal: z.number().int().positive().nullish(),
  proyectoUsuario: proyectoUsuarioSchema.optional(),
  imagenUsuario: z.string().trim().max(45).nullish(),
  condicionUsuario: z.boolean().optional(),
});
