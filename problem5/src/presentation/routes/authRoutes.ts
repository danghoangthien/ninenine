import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { asyncHandler } from '../utils/asyncHandler';
import { validateRequest } from '../middleware/validateRequest';
import { RegisterDTO, LoginDTO } from '../../application/dtos/AuthDTO';

export const createAuthRoutes = (authController: AuthController): Router => {
  const router = Router();

  router.post(
    '/register',
    validateRequest(RegisterDTO),
    asyncHandler(authController.register)
  );
  
  router.post(
    '/login',
    validateRequest(LoginDTO),
    asyncHandler(authController.login)
  );

  return router;
};

