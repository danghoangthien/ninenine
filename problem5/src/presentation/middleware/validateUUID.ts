import { Request, Response, NextFunction } from 'express';
import { validate as uuidValidate } from 'uuid';
import { ApiResponse } from '../utils/response';

export const validateUUID = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params[paramName];
    if (id && !uuidValidate(id)) {
      return ApiResponse.error(res, `Invalid ${paramName} format`, 400);
    }
    next();
  };
};

