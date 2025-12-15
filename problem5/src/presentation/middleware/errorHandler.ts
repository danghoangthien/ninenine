import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/response';
import { DomainError } from '../../domain/errors/DomainError';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);
  
  if (err instanceof DomainError) {
    ApiResponse.error(res, err.message, err.statusCode);
    return;
  }
  
  ApiResponse.error(
    res,
    'Internal server error',
    500,
    process.env.NODE_ENV === 'development' ? err.message : undefined
  );
};

