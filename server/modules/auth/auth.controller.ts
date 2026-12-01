import { Request, Response, NextFunction } from 'express';
import { authService, AuthService } from './auth.service.js';
import { RegisterDto, LoginDto } from './auth.schema.js';
import { AUTH_COOKIE_NAME, AuthenticatedRequest } from '../../middlewares/auth.middleware.js';
import { env } from '../../config/env.js';

function isHttpsRequest(req: Request): boolean {
  return (
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    env.NODE_ENV === 'production'
  );
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isSecure = isHttpsRequest(req);
  const attrs = [
    `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'Max-Age=604800',
    isSecure ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isSecure = isHttpsRequest(req);
  const attrs = [
    `${AUTH_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0',
    isSecure ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.register(req.body as RegisterDto);
      setSessionCookie(req, res, result.token);
      res.status(201).json({
        data: result,
        message: 'Usuario registrado exitosamente',
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.login(req.body as LoginDto);
      setSessionCookie(req, res, result.token);
      res.status(200).json({
        data: result,
        message: 'Sesión iniciada correctamente',
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    clearSessionCookie(req, res);
    res.status(200).json({
      message: 'Sesión cerrada correctamente',
    });
  };

  me = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await this.service.getCurrentUser(req.user!.id);
      res.status(200).json({
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, preferredCurrency } = req.body;
      const user = await this.service.updateProfile(req.user!.id, { name, preferredCurrency });
      res.status(200).json({
        data: { user },
        message: 'Perfil actualizado exitosamente',
      });
    } catch (error) {
      next(error);
    }
  };

  completeOnboarding = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { preferredCurrency, initialBalance, accountName } = req.body;
      const user = await this.service.completeOnboarding(req.user!.id, {
        preferredCurrency,
        initialBalance: typeof initialBalance === 'number' ? initialBalance : undefined,
        accountName,
      });
      res.status(200).json({
        data: { user },
        message: 'Configuración inicial completada exitosamente',
      });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { currentPassword, newPassword } = req.body;
      await this.service.changePassword(req.user!.id, currentPassword, newPassword);
      res.status(200).json({
        message: 'Contraseña cambiada exitosamente',
      });
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
