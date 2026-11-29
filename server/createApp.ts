import express from 'express';
import rateLimit from 'express-rate-limit';
import { initializeDatabase } from './db.ts';
import { seedReferenceData } from './seed.ts';
import { authRouter } from './routes/auth.ts';
import { publicRouter } from './routes/public.ts';
import { membersRouter } from './routes/members.ts';
import { ecommerceRouter } from './routes/ecommerce.ts';
import { videosRouter } from './routes/videos.ts';
import { walletRouter } from './routes/wallet.ts';
import { kycRouter } from './routes/kyc.ts';
import { supportRouter } from './routes/support.ts';
import { gamesRouter } from './routes/games.ts';
import { adminRouter } from './routes/admin.ts';

export function createExpressApp(): express.Express {
  initializeDatabase();
  seedReferenceData();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers compatible with AI Studio iframe & HostyCare HTTPS
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication requests. Please try again shortly.' },
  });

  const mutationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'wvdh-erp-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/public', publicRouter);
  app.use('/api/members', mutationLimiter, membersRouter);
  app.use('/api', mutationLimiter, ecommerceRouter);
  app.use('/api/videos', mutationLimiter, videosRouter);
  app.use('/api/wallet', mutationLimiter, walletRouter);
  app.use('/api/kyc', mutationLimiter, kycRouter);
  app.use('/api/support', mutationLimiter, supportRouter);
  app.use('/api/games', mutationLimiter, gamesRouter);
  app.use('/api/admin', adminRouter);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[WVDH API Error]', err.message);
    res.status(500).json({ error: err.message || 'Internal server error.' });
  });

  return app;
}
