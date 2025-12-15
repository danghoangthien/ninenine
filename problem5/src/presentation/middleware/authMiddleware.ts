import { Request, Response, NextFunction } from 'express';
import { AuthenticationService } from '../../domain/services/AuthenticationService';

export interface AuthRequest extends Request {
  userId?: string;
  userEmail?: string;
}

export const authMiddleware = (authService: AuthenticationService) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
      }

      const token = authHeader.substring(7);
      
      try {
        const payload = authService.verifyToken(token);
        req.userId = payload.userId;
        req.userEmail = payload.email;
        next();
      } catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }
    } catch (error) {
      return res.status(401).json({ error: 'Authentication failed' });
    }
  };
};

