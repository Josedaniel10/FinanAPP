import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede exceder 80 caracteres'),
  email: z
    .string()
    .trim()
    .email('El formato del correo electrónico es inválido')
    .toLowerCase(),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(100, 'La contraseña es demasiado larga'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('El formato del correo electrónico es inválido')
    .toLowerCase(),
  password: z
    .string()
    .min(1, 'Debe ingresar su contraseña'),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede exceder 80 caracteres')
    .optional(),
  preferredCurrency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Código de moneda inválido (3 letras ISO)')
    .transform((v) => v.toUpperCase())
    .optional(),
});

export const onboardingSchema = z.object({
  preferredCurrency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Código de moneda inválido (3 letras ISO)')
    .transform((v) => v.toUpperCase()),
  initialBalance: z.coerce.number().min(0, 'El saldo inicial no puede ser negativo').optional(),
  accountName: z.string().trim().min(1).max(60).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'La contraseña actual es obligatoria'),
  newPassword: z
    .string()
    .min(6, 'La nueva contraseña debe tener al menos 6 caracteres')
    .max(100, 'La nueva contraseña es demasiado larga'),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
export type OnboardingDto = z.infer<typeof onboardingSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
