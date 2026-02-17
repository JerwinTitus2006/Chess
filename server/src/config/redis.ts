import Redis from 'ioredis';
import { logger } from '@/utils/logger';

const NODE_ENV = process.env.NODE_ENV || 'development';

export let redisClient: Redis;

export const connectRedis = async (): Promise<void> => {
  try {
    const redisURL = process.env.REDIS_URL || 'redis://localhost:6379';
    
    redisClient = new Redis(redisURL, {
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      
      // Connection timeout
      connectTimeout: 5000,
      commandTimeout: 5000,
      
      // Disable auto reconnection in development to prevent spam
      enableAutoPipelining: false,
      maxRetriesPerRequest: NODE_ENV === 'production' ? null : 1,
      
      // Reconnection settings - more conservative in development
      retryOn: (error) => {
        if (process.env.NODE_ENV === 'development') {
          // Don't retry in development
          return false;
        }
        const targetError = error.message.includes('READONLY');
        return targetError;
      },
    });

    // Set up error handling before connecting
    redisClient.on('error', (error) => {
      if (process.env.NODE_ENV === 'development') {
        // Suppress Redis errors in development
        logger.debug('Redis connection error in development:', error.message);
      } else {
        logger.error('Redis connection error:', error);
      }
    });

    redisClient.on('connect', () => {
      logger.info('Connected to Redis');
    });

    redisClient.on('ready', () => {
      logger.info('Redis is ready to receive commands');
    });

    redisClient.on('close', () => {
      if (process.env.NODE_ENV !== 'development') {
        logger.warn('Redis connection closed');
      }
    });

    redisClient.on('reconnecting', () => {
      logger.info('Reconnecting to Redis...');
    });

    // Connect to Redis with timeout
    await redisClient.connect();
    
    // Test Redis connection
    await redisClient.ping();
    logger.info('Redis ping successful');

  } catch (error) {
    // Clean up the client if connection fails
    if (redisClient) {
      redisClient.disconnect();
    }
    
    if (process.env.NODE_ENV === 'production') {
      logger.error('Redis connection failed:', error);
      throw error;
    } else {
      logger.warn('Redis connection failed in development mode:', error.message);
      throw error;
    }
  }
};

// Redis utility functions
export const cacheService = {
  async get(key: string): Promise<string | null> {
    try {
      return await redisClient.get(key);
    } catch (error) {
      logger.error('Redis GET error:', error);
      return null;
    }
  },

  async set(key: string, value: string, ttl?: number): Promise<boolean> {
    try {
      if (ttl) {
        await redisClient.setex(key, ttl, value);
      } else {
        await redisClient.set(key, value);
      }
      return true;
    } catch (error) {
      logger.error('Redis SET error:', error);
      return false;
    }
  },

  async del(key: string): Promise<boolean> {
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.error('Redis DEL error:', error);
      return false;
    }
  },

  async exists(key: string): Promise<boolean> {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis EXISTS error:', error);
      return false;
    }
  },
};