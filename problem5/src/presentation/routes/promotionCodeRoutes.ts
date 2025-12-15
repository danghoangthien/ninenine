import { Router } from 'express';
import { PromotionCodeController } from '../controllers/PromotionCodeController';
import { authMiddleware } from '../middleware/authMiddleware';
import { AuthenticationService } from '../../domain/services/AuthenticationService';
import { asyncHandler } from '../utils/asyncHandler';
import { validateRequest } from '../middleware/validateRequest';
import { validateUUID } from '../middleware/validateUUID';
import { CreatePromotionCodeDTO, UpdatePromotionCodeDTO } from '../../application/dtos/PromotionCodeDTO';

export const promotionCodeRoutes = (
  promotionCodeController: PromotionCodeController,
  authService: AuthenticationService
): Router => {
  const router = Router();

  router.get('/', asyncHandler(promotionCodeController.findAll));
  router.get('/:id', validateUUID('id'), asyncHandler(promotionCodeController.findById));

  router.post(
    '/',
    authMiddleware(authService),
    validateRequest(CreatePromotionCodeDTO),
    asyncHandler(promotionCodeController.create)
  );
  
  router.put(
    '/:id',
    authMiddleware(authService),
    validateUUID('id'),
    validateRequest(UpdatePromotionCodeDTO),
    asyncHandler(promotionCodeController.update)
  );
  
  router.delete(
    '/:id',
    authMiddleware(authService),
    validateUUID('id'),
    asyncHandler(promotionCodeController.delete)
  );

  return router;
};

