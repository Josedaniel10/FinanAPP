import { Router } from 'express';
import { z } from 'zod';
import { aiController } from './ai.controller.js';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import { validateBody } from '../../middlewares/validate.middleware.js';

const voiceTransactionSchema = z
  .object({
    text: z.string().max(2000).optional(),
    audioData: z.string().max(10_000_000).optional(),
    mimeType: z.string().max(100).optional(),
    categories: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          type: z.enum(['INCOME', 'EXPENSE', 'TRANSFER']).optional(),
        })
      )
      .max(200)
      .optional(),
    accounts: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          currency: z.string().optional(),
          isDefault: z.boolean().optional(),
        })
      )
      .max(100)
      .optional(),
    preferredCurrency: z.string().max(10).optional(),
    customDate: z.string().max(40).optional(),
  })
  .refine((d) => Boolean(d.text?.trim() || d.audioData), {
    message: 'Por favor proporciona una grabación de audio o texto para procesar.',
  });

const router = Router();

router.use(authenticateToken);

router.post('/voice-transaction', validateBody(voiceTransactionSchema), aiController.processVoice);
router.get('/context', aiController.getContextInfo);

export default router;
