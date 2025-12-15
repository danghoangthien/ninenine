import { ValueTransformer } from 'typeorm';
import { PromotionCodeStatus } from '../../../domain/value-objects/PromotionCodeStatus';

export const promotionCodeStatusTransformer: ValueTransformer = {
  to(value: PromotionCodeStatus | string | null): string | null {
    if (value === null || value === undefined) return null;
    if (value instanceof PromotionCodeStatus) return value.getValue();
    return value;
  },
  from(value: string | null): PromotionCodeStatus | null {
    if (value === null || value === undefined) return null;
    return new PromotionCodeStatus(value);
  },
};

