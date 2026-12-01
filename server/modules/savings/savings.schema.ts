import { z } from 'zod';

export const createSavingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre de la meta de ahorro es obligatorio.')
    .max(80, 'El nombre no puede exceder 80 caracteres.'),
  targetAmount: z.coerce
    .number()
    .finite('Monto inválido.')
    .positive('El monto objetivo debe ser mayor que 0.'),
  currentAmount: z.coerce
    .number()
    .finite('Monto inválido.')
    .min(0, 'El monto actual no puede ser negativo.')
    .optional()
    .default(0),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD).')
    .optional(),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Color hexadecimal inválido.')
    .optional(),
  icon: z.string().trim().max(40).optional(),
  accountId: z.string().trim().min(1).optional(),
});

export const updateSavingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre no puede estar vacío.')
    .max(80, 'El nombre no puede exceder 80 caracteres.')
    .optional(),
  targetAmount: z.coerce
    .number()
    .finite('Monto inválido.')
    .positive('El monto objetivo debe ser mayor que 0.')
    .optional(),
  currentAmount: z.coerce
    .number()
    .finite('Monto inválido.')
    .min(0, 'El monto actual no puede ser negativo.')
    .optional(),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD).')
    .optional(),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Color hexadecimal inválido.')
    .optional(),
  icon: z.string().trim().max(40).optional(),
  accountId: z.string().trim().optional(),
});

export const contributeSavingsSchema = z.object({
  amount: z.coerce
    .number()
    .finite('Monto inválido.')
    .positive('El monto de aporte debe ser mayor que 0.'),
  deductFromAccountId: z.string().trim().min(1).optional(),
});
