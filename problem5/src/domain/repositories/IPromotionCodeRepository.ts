import { PromotionCode } from '../entities/PromotionCode';

export interface IPromotionCodeRepository {
  findById(id: string): Promise<PromotionCode | null>;
  findByCode(code: string): Promise<PromotionCode | null>;
  findAll(filters?: PromotionCodeFilters): Promise<PromotionCode[]>;
  create(promotionCode: PromotionCode): Promise<PromotionCode>;
  update(promotionCode: PromotionCode): Promise<PromotionCode>;
  delete(id: string): Promise<boolean>;
}

export interface PromotionCodeFilters {
  status?: string;
  createdBy?: string;
  code?: string;
  limit?: number;
  offset?: number;
}

