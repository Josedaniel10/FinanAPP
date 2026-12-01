import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { env } from './server/config/env.js';
import { connectMongoDB, disconnectMongoDB } from './server/db/mongodb.js';
import { runDatabaseSeed } from './server/db/seed-database.js';
import apiRouter from './server/routes/api.routes.js';
import { errorHandler } from './server/middlewares/error.middleware.js';

import mongoose from 'mongoose';

export async function initializeDatabase(): Promise<void> {
  // 1. Initialize MongoDB Atlas connection and system seed
  try {
    await connectMongoDB();
    await runDatabaseSeed();
  } catch (err: any) {
    console.warn('⚠️ [MongoDB Atlas] Conexión pendiente. El servidor web iniciará en el puerto 3000 para servir la aplicación.');
    console.warn(`👉 Aviso: ${err.message || err}`);
  }
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // 2. Security headers & origin-validated CORS
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      if (!origin) {
        return callback(null, { origin: false, credentials: true });
      }

      const host = req.header('Host');
      const allowedLocalOrigins = [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        ...(host ? [`https://${host}`, `http://${host}`] : []),
        ...env.CORS_ORIGIN,
      ];

      if (allowedLocalOrigins.includes(origin)) {
        return callback(null, { origin: true, credentials: true });
      }

      return callback(null, { origin: false });
    })
  );

  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Middleware ensuring MongoDB Atlas is ready for transactional API requests
  app.use('/api/v1', (req, res, next) => {
    if (req.path === '/health') {
      return next();
    }
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        code: 'MONGODB_ATLAS_REQUIRED',
        message:
          'Caudal está configurada para operar exclusivamente con MongoDB Atlas. Por favor, define tu variable MONGODB_URI en el archivo .env para sincronizar con tu base de datos en la nube.',
      });
    }
    next();
  });

  // 3. API Routes
  app.use('/api/v1', apiRouter);

  // 4. API Error Handling Middleware
  app.use('/api/v1', errorHandler);

  // 6. Global error handler fallback
  app.use(errorHandler);
  return app;
}

async function bootstrap() {
  const app = createApp();

  // Frontend serving
  const isProduction = env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  // AI Studio environment requires server to listen strictly on port 3000
  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Caudal Server running on http://localhost:${PORT}`);
    console.log(`📡 Caudal API v1 ready at http://localhost:${PORT}/api/v1`);

    // Initialize database in background so port 3000 is open immediately
    initializeDatabase().catch((err) => {
      console.warn('⚠️ Background database initialization notice:', err?.message || err);
    });
  });

  process.on('SIGINT', async () => {
    await disconnectMongoDB();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await disconnectMongoDB();
    process.exit(0);
  });
}

if (!process.env.VERCEL) {
  bootstrap().catch((err) => {
    console.error('Fatal bootstrap error:', err);
    process.exit(1);
  });
}
