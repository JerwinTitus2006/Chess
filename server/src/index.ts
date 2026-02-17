import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import RedisStore from 'connect-redis';
import path from 'path';

import { connectDB } from '@/config/database';
import { connectRedis, redisClient } from '@/config/redis';
import { logger } from '@/utils/logger';
import { errorHandler } from '@/middleware/errorHandler';
import { authLimiter, generalLimiter } from '@/middleware/rateLimiter';

// Import routes
import authRoutes from '@/routes/auth';
import gameRoutes from '@/routes/games';
import engineRoutes from '@/routes/engine';
import tournamentRoutes from '@/routes/tournaments';
import userRoutes from '@/routes/users';
import databaseRoutes from '@/routes/database';

// Import socket handlers
import { initializeSocketHandlers } from '@/socket';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "ws:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
}));

// Compression
app.use(compression());

// Rate limiting
app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
function configureSession() {
  // Use Redis store if available, otherwise use memory store
  if (isRedisAvailable && redisClient) {
    app.use(session({
      store: new RedisStore({ client: redisClient }),
      secret: process.env.SESSION_SECRET || 'your-session-secret',
      resave: false,
      saveUninitialized: false,
      name: process.env.SESSION_NAME || 'chess-session',
      cookie: {
        secure: NODE_ENV === 'production',
        httpOnly: true,
        maxAge: parseInt(process.env.SESSION_TIMEOUT || '1800000'), // 30 minutes
      },
    }));
    logger.info('Session configured with Redis store');
  } else {
    // Use memory session store when Redis is not available
    app.use(session({
      secret: process.env.SESSION_SECRET || 'your-session-secret',
      resave: false,
      saveUninitialized: false,
      name: process.env.SESSION_NAME || 'chess-session',
      cookie: {
        secure: false, // HTTP for development
        httpOnly: true,
        maxAge: parseInt(process.env.SESSION_TIMEOUT || '1800000'), // 30 minutes
      },
    }));
    logger.info('Session configured with memory store');
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
    version: process.env.npm_package_version || '1.0.0',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/engine', engineRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/database', databaseRoutes);

// Serve static files in production
if (NODE_ENV === 'production') {
  app.use(express.static('public'));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
  });
}

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

// Global variable to track Redis availability
let isRedisAvailable = false;

// Initialize database and services
async function startServer() {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info('MongoDB connected successfully');

    // Try to connect to Redis (optional in development)
    if (NODE_ENV === 'production') {
      // Redis is required in production
      try {
        await connectRedis();
        isRedisAvailable = true;
        logger.info('Redis connected successfully');
      } catch (error) {
        logger.error('Redis connection failed in production:', error);
        process.exit(1);
      }
    } else {
      // Redis is optional in development
      try {
        await connectRedis();
        isRedisAvailable = true;
        logger.info('Redis connected successfully');
      } catch (error) {
        logger.warn('Redis connection failed, using memory session store for development');
        isRedisAvailable = false;
      }
    }
    
    // Configure session
    configureSession();
    logger.info('Session middleware configured');

    // Initialize Socket.io handlers
    initializeSocketHandlers(io);
    logger.info('Socket.io handlers initialized');

    // Start server
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} in ${NODE_ENV} mode`);
      logger.info(`Health check available at http://localhost:${PORT}/health`);
      if (!isRedisAvailable && NODE_ENV === 'development') {
        logger.warn('Running in development mode without Redis - using memory sessions');
      }
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  logger.error('Unhandled Rejection:', error);
  process.exit(1);
});

// Start the server
startServer();

export { app, server, io };