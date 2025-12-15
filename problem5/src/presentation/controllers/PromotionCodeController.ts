import { Request, Response } from 'express';
import { PromotionCodeUseCase } from '../../application/use-cases/PromotionCodeUseCase';
import { CreatePromotionCodeDTO, UpdatePromotionCodeDTO, PromotionCodeFiltersDTO } from '../../application/dtos/PromotionCodeDTO';
import { AuthRequest } from '../middleware/authMiddleware';
import { ApiResponse } from '../utils/response';

export class PromotionCodeController {
  constructor(private promotionCodeUseCase: PromotionCodeUseCase) {}

  create = async (req: AuthRequest, res: Response): Promise<void> => {
    const dto: CreatePromotionCodeDTO = req.body;
    const result = await this.promotionCodeUseCase.create(dto, req.userId!);
    ApiResponse.success(res, result, 201);
  };

  findAll = async (req: Request, res: Response): Promise<void> => {
    const parseNumber = (value: string | undefined): number | undefined => {
      if (!value) return undefined;
      const parsed = parseInt(value, 10);
      return isNaN(parsed) ? undefined : parsed;
    };

    const filters: PromotionCodeFiltersDTO = {
      status: req.query.status && typeof req.query.status === 'string' && req.query.status.trim() !== '' 
        ? req.query.status.trim() 
        : undefined,
      createdBy: req.query.createdBy && typeof req.query.createdBy === 'string' && req.query.createdBy.trim() !== '' 
        ? req.query.createdBy.trim() 
        : undefined,
      code: req.query.code && typeof req.query.code === 'string' && req.query.code.trim() !== '' 
        ? req.query.code.trim() 
        : undefined,
      limit: parseNumber(req.query.limit as string),
      offset: parseNumber(req.query.offset as string),
    };
    
    const result = await this.promotionCodeUseCase.findAll(filters);
    ApiResponse.success(res, result);
  };

  findById = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const result = await this.promotionCodeUseCase.findById(id);
    ApiResponse.success(res, result);
  };

  update = async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const dto: UpdatePromotionCodeDTO = req.body;
    const result = await this.promotionCodeUseCase.update(id, dto);
    ApiResponse.success(res, result);
  };

  delete = async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    await this.promotionCodeUseCase.delete(id);
    res.status(204).send();
  };
}

