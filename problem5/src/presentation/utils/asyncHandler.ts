import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../../domain/errors/DomainError';

export const asyncHandler = (
  fn: (req: Request | any, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      if (error instanceof DomainError) {
        return res.status(error.statusCode).json({ 
          success: false,
          error: error.message 
        });
      }
      next(error);
  });
  };
};

