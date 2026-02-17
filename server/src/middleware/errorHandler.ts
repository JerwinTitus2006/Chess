import { Request, Response, NextFunction } from 'express';
import { logger } from '@/utils/logger';

interface CustomError extends Error {
  statusCode?: number;
  status?: string;
  isOperational?: boolean;
}

export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let err = { ...error };
  err.message = error.message;

  // Log error
  logger.error(error);

  // Mongoose bad ObjectId
  if (error.name === 'CastError') {
    const message = 'Resource not found';
    err = { ...err, message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (error.message?.includes('duplicate key error')) {
    const message = 'Duplicate field value entered';
    err = { ...err, message, statusCode: 400 };
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const message = 'Validation Error';
    err = { ...err, message, statusCode: 400 };
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    err = { ...err, message, statusCode: 401 };
  }

  if (error.name === 'TokenExpiredError') {
    const message = 'Token expired';
    err = { ...err, message, statusCode: 401 };
  }

  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
};