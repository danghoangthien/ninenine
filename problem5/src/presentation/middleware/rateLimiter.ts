import rateLimit from 'express-rate-limit';
import { RedisStore, type RedisReply } from 'rate-limit-redis';
import Redis from 'ioredis';
import config from '../../infrastructure/config';
import { ApiResponse } from '../utils/response';

let redisClient: Redis | null = null;
let rateLimitStore: RedisStore | undefined = undefined;

if (config.get<boolean>('redis.enabled')) {
  try {
    redisClient = new Redis({
      host: config.get<string>('redis.host'),
      port: config.get<number>('redis.port'),
      password: config.get<string>('redis.password') || undefined,
      lazyConnect: config.get<boolean>('redis.pool.lazyConnect') ?? false,
      connectTimeout: config.get<number>('redis.pool.connectTimeout') || 10000,
      commandTimeout: config.get<number>('redis.pool.commandTimeout') || 5000,
      maxRetriesPerRequest: config.get<number>('redis.pool.maxRetriesPerRequest') || 3,
      retryStrategy: (times: number) => {
        const maxDelay = config.get<number>('redis.pool.retryStrategy.maxDelay') || 2000;
        return Math.min(times * 50, maxDelay);
      },
      keepAlive: config.get<number>('redis.pool.keepAlive') || 30000,
      enableReadyCheck: true,
      enableOfflineQueue: false,
    });

    redisClient.on('connect', () => {
      console.log('Redis Rate Limit Store connected');
    });

    redisClient.on('ready', () => {
      console.log('Redis Rate Limit Store ready');
    });

    redisClient.on('error', (err: Error) => {
      console.error('Redis Rate Limit Store error:', err);
    });

    redisClient.on('close', () => {
      console.log('Redis Rate Limit Store connection closed');
    });

    rateLimitStore = new RedisStore({
      sendCommand: (command: string, ...args: string[]) =>
        redisClient!.call(command, ...args) as Promise<RedisReply>,
    });

    console.log('Rate limiting using Redis store');
  } catch (error) {
    console.error('Failed to initialize Redis store for rate limiting, falling back to memory:', error);
    rateLimitStore = undefined;
  }
}

const defaultLimiter = rateLimit({
  windowMs: config.get<number>('rateLimit.windowMs') || 15 * 60 * 1000,
  max: config.get<number>('rateLimit.max') || 100,
  store: rateLimitStore,
  message: (req: any, res: any) => {
    ApiResponse.error(res, 'Too many requests from this IP, please try again later.', 429);
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    return !config.get<boolean>('rateLimit.enabled');
  },
});

const authLimiter = rateLimit({
  windowMs: config.get<number>('rateLimit.authWindowMs') || 15 * 60 * 1000,
  max: config.get<number>('rateLimit.authMax') || 10,
  store: rateLimitStore,
  message: (req: any, res: any) => {
    ApiResponse.error(res, 'Too many authentication attempts, please try again later.', 429);
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    return !config.get<boolean>('rateLimit.enabled');
  },
});

export const closeRateLimiterRedis = async (): Promise<void> => {
  if (redisClient) {
    try {
      await redisClient.quit();
      console.log('Rate limiter Redis connection closed');
    } catch (error) {
      console.error('Error closing rate limiter Redis connection:', error);
      redisClient.disconnect(false);
    } finally {
      redisClient = null;
      rateLimitStore = undefined;
    }
  }
};

export { defaultLimiter, authLimiter };

