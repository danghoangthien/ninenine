import morgan from 'morgan';
import { Request, Response } from 'express';

export const requestLogger = morgan('combined', {
  skip: (req: Request, res: Response) => {
    return res.statusCode < 400 && req.path === '/health';
  },
});

