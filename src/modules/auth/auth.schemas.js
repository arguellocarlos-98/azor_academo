import { z } from 'zod';

export const loginSchema = z.object({
  nicknameUsuario: z
    .string({ error: 'Login requerido' })
    .trim()
    .min(1, 'Login requerido')
    .max(45, 'Login demasiado largo'),
  passwordUsuario: z
    .string({ error: 'Contraseña requerida' })
    .min(1, 'Contraseña requerida')
    .max(128, 'Contraseña demasiado larga'),
});

export const refreshSchema = z.object({
  refreshToken: z.string({ error: 'Refresh token requerido' }).min(20, 'Refresh token inválido'),
});

export const logoutSchema = z.object({
  refreshToken: z.string({ error: 'Refresh token requerido' }).min(20, 'Refresh token inválido'),
});
