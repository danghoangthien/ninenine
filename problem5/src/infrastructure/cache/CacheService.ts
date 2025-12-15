import config from '../config';
import Redis, { RedisOptions } from 'ioredis';

export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: any, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  close(): Promise<void>;
}

class MemoryCacheService implements ICacheService {
  private cache: Map<string, { value: any; expiresAt: number }> = new Map();

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (item.expiresAt < Date.now()) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value as T;
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    const expiresAt = Date.now() + ttl * 1000;
    this.cache.set(key, { value, expiresAt });
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  async close(): Promise<void> {
    this.cache.clear();
  }
}

class RedisCacheService implements ICacheService {
  private redis: Redis | null = null;
  private isConnected: boolean = false;
  private isClosing: boolean = false;

  constructor() {
    if (config.get<boolean>('redis.enabled')) {
      try {
        const maxConnections = config.get<number>('redis.pool.maxConnections') || 1;
        
        if (maxConnections > 1) {
          console.warn(`Redis pool maxConnections is set to ${maxConnections}. For single Redis instance, 1 connection is optimal. Multiple connections are only needed for Redis Cluster.`);
        }

        const redisConfig: RedisOptions = {
          host: config.get<string>('redis.host'),
          port: config.get<number>('redis.port'),
          password: config.get<string>('redis.password') || undefined,
          lazyConnect: config.get<boolean>('redis.pool.lazyConnect') ?? false,
          connectTimeout: config.get<number>('redis.pool.connectTimeout') || 10000,
          commandTimeout: config.get<number>('redis.pool.commandTimeout') || 5000,
          maxRetriesPerRequest: config.get<number>('redis.pool.maxRetriesPerRequest') || 3,
          retryStrategy: (times: number) => {
            if (this.isClosing) {
              return null;
            }
            const maxDelay = config.get<number>('redis.pool.retryStrategy.maxDelay') || 2000;
            const delay = Math.min(times * 50, maxDelay);
            return delay;
          },
          keepAlive: config.get<number>('redis.pool.keepAlive') || 30000,
          enableReadyCheck: true,
          enableOfflineQueue: false,
        };

        this.redis = new Redis(redisConfig);

        this.redis.on('connect', () => {
          this.isConnected = true;
          console.log(`Redis connected (maxConnections: ${maxConnections}, using single connection for optimal performance)`);
        });

        this.redis.on('ready', () => {
          this.isConnected = true;
          console.log('Redis ready');
        });

        this.redis.on('error', (err: Error) => {
          if (!this.isClosing) {
            console.error('Redis error:', err);
            this.isConnected = false;
          }
        });

        this.redis.on('close', () => {
          this.isConnected = false;
          console.log('Redis connection closed');
        });

        this.redis.on('end', () => {
          this.isConnected = false;
          console.log('Redis connection ended');
        });
      } catch (error) {
        console.error('Failed to initialize Redis:', error);
        this.isConnected = false;
      }
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isConnected || !this.redis) return null;
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Redis get error:', error);
      return null;
    }
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    if (!this.isConnected || !this.redis) return;
    try {
      await this.redis.setex(key, ttl, JSON.stringify(value));
    } catch (error) {
      console.error('Redis set error:', error);
    }
  }

  async delete(key: string): Promise<void> {
    if (!this.isConnected || !this.redis) return;
    try {
      await this.redis.del(key);
    } catch (error) {
      console.error('Redis delete error:', error);
    }
  }

  async clear(): Promise<void> {
    if (!this.isConnected || !this.redis || this.isClosing) return;
    try {
      await this.redis.flushdb();
    } catch (error) {
      console.error('Redis clear error:', error);
    }
  }

  async close(): Promise<void> {
    if (!this.redis || this.isClosing) return;
    
    this.isClosing = true;
    this.isConnected = false;

    try {
      const redisInstance = this.redis;
      
      await Promise.race([
        redisInstance.quit().catch((err) => {
          console.error('Error during Redis quit:', err);
          throw err;
        }),
        new Promise<void>((_, reject) => {
          setTimeout(() => {
            reject(new Error('Redis close timeout'));
          }, 5000);
        })
      ]);
      
      console.log('Redis connection pool closed gracefully');
    } catch (error: any) {
      console.error('Error closing Redis connection:', error);
      if (this.redis) {
        this.redis.disconnect(false);
      }
    } finally {
      this.redis = null;
    }
  }
}

export const cacheService: ICacheService = config.get<boolean>('redis.enabled')
  ? new RedisCacheService()
  : new MemoryCacheService();

