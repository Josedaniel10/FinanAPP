import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';
import { authRepository } from '../modules/auth/auth.repository.js';
import { UserWithoutPassword } from '../modules/auth/auth.types.js';

export const AUTH_COOKIE_NAME = 'caudal_session';

export interface AuthenticatedRequest extends Request {
  user?: UserWithoutPassword;
}

interface JwtPayload {
  userId: string;
  email: string;
}

function extractCookieToken(cookieHeader?: string): string | undefined {
  if (!cookieHeader) return undefined;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === AUTH_COOKIE_NAME) {
      return decodeURIComponent(pair.slice(eqIdx + 1).trim());
    }
  }
  return undefined;
}

function isMutatingMethod(method: string): boolean {
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    let token: string | undefined;
    let authSource: 'bearer' | 'cookie' | null = null;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
      authSource = 'bearer';
    } else {
      token = extractCookieToken(req.headers.cookie);
      if (token) {
        authSource = 'cookie';
      }
    }

    if (!token) {
      throw new AppError(401, 'No autorizado. Token de autenticación ausente.');
    }

    // CSRF protection when session is authenticated solely via cookie on state-changing routes
    if (authSource === 'cookie' && isMutatingMethod(req.method)) {
      const requestedWith = req.headers['x-requested-with'];
      const origin = req.headers.origin;
      const host = req.headers.host;
      const isSameHost =
        Boolean(origin && host) &&
        (origin === `https://${host}` || origin === `http://${host}`);

      if (requestedWith !== 'XMLHttpRequest' && !isSameHost) {
        throw new AppError(403, 'Solicitud bloqueada por validación de origen CSRF.');
      }
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new AppError(401, 'Sesión expirada o token inválido. Inicie sesión nuevamente.');
    }

    const user = await authRepository.findById(decoded.userId);
    if (!user) {
      throw new AppError(401, 'Usuario no encontrado o sesión inválida.');
    }

    // Strip passwordHash
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...safeUser } = user;
    req.user = safeUser;

    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    throw new AppError(401, 'No autenticado. Inicie sesión para continuar.');
  }
  if (req.user.role !== 'ADMIN') {
    throw new AppError(403, 'Acceso denegado. Se requieren privilegios de Administrador.');
  }
  next();
};

