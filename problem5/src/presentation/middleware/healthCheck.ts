import { Request, Response } from 'express';
import { AppDataSource } from '../../infrastructure/database/DataSource';
import { cacheService } from '../../infrastructure/cache/CacheService';
import config from '../../infrastructure/config';

export const healthCheck = async (req: Request, res: Response): Promise<void> => {
  const checks: Record<string, string> = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };

  try {
    if (AppDataSource.isInitialized) {
      await AppDataSource.query('SELECT 1');
      checks.database = 'healthy';
    } else {
      checks.database = 'unhealthy';
    }
  } catch (error) {
    checks.database = 'unhealthy';
  }

  if (config.get<boolean>('redis.enabled')) {
    try {
      await cacheService.get('health-check');
      checks.cache = 'healthy';
    } catch (error) {
      checks.cache = 'unhealthy';
    }
  }

  const isHealthy = checks.database === 'healthy';
  res.status(isHealthy ? 200 : 503).json(checks);
};

