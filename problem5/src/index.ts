import 'reflect-metadata';
import * as dotenv from 'dotenv';
import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import { initializeDatabase, closeDatabase } from './infrastructure/database/DataSource';
import { UserRepository } from './infrastructure/repositories/UserRepository';
import { PromotionCodeRepository } from './infrastructure/repositories/PromotionCodeRepository';
import { CachedPromotionCodeRepository } from './infrastructure/repositories/CachedPromotionCodeRepository';
import { AuthenticationService } from './domain/services/AuthenticationService';
import { AuthUseCase } from './application/use-cases/AuthUseCase';
import { PromotionCodeUseCase } from './application/use-cases/PromotionCodeUseCase';
import { AuthController } from './presentation/controllers/AuthController';
import { PromotionCodeController } from './presentation/controllers/PromotionCodeController';
import { createAuthRoutes } from './presentation/routes/authRoutes';
import { promotionCodeRoutes } from './presentation/routes/promotionCodeRoutes';
import { errorHandler } from './presentation/middleware/errorHandler';
import { defaultLimiter, authLimiter, closeRateLimiterRedis } from './presentation/middleware/rateLimiter';
import { requestLogger } from './presentation/middleware/requestLogger';
import { healthCheck } from './presentation/middleware/healthCheck';
import { cacheService } from './infrastructure/cache/CacheService';
import config from './infrastructure/config';

dotenv.config();

const app = express();
const PORT = config.get<number>('server.port') || 3000;

// @ts-ignore - Type compatibility issue between middleware and Express types
app.use(helmet());
// @ts-ignore - Type compatibility issue between middleware and Express types
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);
app.use(defaultLimiter);

let server: any = null;

const gracefulShutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  if (server) {
    server.close(() => {
      console.log('HTTP server closed');
    });
  }

  try {
    await Promise.all([
      closeDatabase(),
      cacheService.close(),
      closeRateLimiterRedis(),
    ]);
    console.log('All connections closed gracefully');
    process.exit(0);
  } catch (error) {
    console.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException').then(() => {
    process.exit(1);
  });
});

initializeDatabase()
  .then(() => {
    console.log('Database initialized successfully');

    const userRepository = new UserRepository();
    const basePromotionCodeRepository = new PromotionCodeRepository();
    const promotionCodeRepository = new CachedPromotionCodeRepository(basePromotionCodeRepository);

    const authService = new AuthenticationService(
      config.get<string>('jwt.secret'),
      config.get<string>('jwt.expiresIn')
    );

    const authUseCase = new AuthUseCase(userRepository, authService);
    const promotionCodeUseCase = new PromotionCodeUseCase(promotionCodeRepository);

    const authController = new AuthController(authUseCase);
    const promotionCodeController = new PromotionCodeController(promotionCodeUseCase);

    app.use('/api/auth', authLimiter, createAuthRoutes(authController));
    app.use('/api/promotion-codes', promotionCodeRoutes(promotionCodeController, authService));

    app.get('/health', healthCheck);

    app.use(errorHandler);

    server = app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`API endpoints:`);
      console.log(`  POST   /api/auth/register`);
      console.log(`  POST   /api/auth/login`);
      console.log(`  POST   /api/promotion-codes`);
      console.log(`  GET    /api/promotion-codes`);
      console.log(`  GET    /api/promotion-codes/:id`);
      console.log(`  PUT    /api/promotion-codes/:id`);
      console.log(`  DELETE /api/promotion-codes/:id`);
    });
  })
  .catch((error) => {
    console.error('Error during database initialization:', error);
    process.exit(1);
  });

