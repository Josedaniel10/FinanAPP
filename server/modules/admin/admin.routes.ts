import { Router } from 'express';
import { z } from 'zod';
import { adminController } from './admin.controller.js';
import { authenticateToken, requireAdmin } from '../../middlewares/auth.middleware.js';
import { validateBody } from '../../middlewares/validate.middleware.js';

const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'USER'], {
    error: 'Rol inválido. Debe ser ADMIN o USER.',
  }),
});

const router = Router();

// Protect all admin endpoints with both token authentication and requireAdmin role check
router.use(authenticateToken);
router.use(requireAdmin);

router.get('/users', (req, res, next) => adminController.getUsers(req, res).catch(next));
router.post('/users/:userId/unlock', (req, res, next) => adminController.unlockUser(req, res).catch(next));
router.patch('/users/:userId/role', validateBody(updateRoleSchema), (req, res, next) => adminController.updateUserRole(req, res).catch(next));
router.delete('/users/:userId', (req, res, next) => adminController.deleteUser(req, res).catch(next));
router.get('/stats', (req, res, next) => adminController.getSystemStats(req, res).catch(next));

export default router;
