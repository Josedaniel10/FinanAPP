import { z } from 'zod';

const accountTypeEnum = z.enum(['CASH', 'BANK', 'SAVINGS', 'CREDIT', 'INVESTMENT', 'OTHER']);

export const createAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre de la cuenta es requerido.')
    .max(60, 'El nombre no puede exceder 60 caracteres.'),
  type: accountTypeEnum.optional().default('CASH'),
  balance: z.coerce.number().finite('Saldo inválido.').optional().default(0),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Código de moneda inválido (3 letras ISO).')
    .transform((v) => v.toUpperCase())
    .optional()
    .default('USD'),
  isDefault: z.boolean().optional().default(false),
});

export const updateAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre de la cuenta no puede estar vacío.')
    .max(60, 'El nombre no puede exceder 60 caracteres.')
    .optional(),
  type: accountTypeEnum.optional(),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{3}$/, 'Código de moneda inválido (3 letras ISO).')
    .transform((v) => v.toUpperCase())
    .optional(),
  isDefault: z.boolean().optional(),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
