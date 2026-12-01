import { Router } from 'express';
import { authController } from './auth.controller.js';
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  onboardingSchema,
  changePasswordSchema,
} from './auth.schema.js';
import { validateBody } from '../../middlewares/validate.middleware.js';
import { authenticateToken } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticateToken, authController.me);
router.put('/profile', authenticateToken, validateBody(updateProfileSchema), authController.updateProfile);
router.post('/onboarding', authenticateToken, validateBody(onboardingSchema), authController.completeOnboarding);
router.put('/password', authenticateToken, validateBody(changePasswordSchema), authController.changePassword);

export default router;
