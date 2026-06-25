import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import budgetRoutes from './modules/budgets/budgets.routes.js';
import categoryRoutes from './modules/categories/categories.routes.js';
import transactionRoutes from './modules/transactions/transactions.routes.js';

// Build the Express app without starting a server, so tests can import it
// and drive it with supertest.
export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json());

  // Liveness probe for Docker/CI.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/transactions', transactionRoutes);
  app.use('/api/budgets', budgetRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
