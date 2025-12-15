import { ValueTransformer } from 'typeorm';
import { PromotionCodeString } from '../../../domain/value-objects/PromotionCodeString';

export const promotionCodeStringTransformer: ValueTransformer = {
  to(value: PromotionCodeString | string | null): string | null {
    if (value === null || value === undefined) return null;
    if (value instanceof PromotionCodeString) return value.getValue();
    return value;
  },
  from(value: string | null): PromotionCodeString | null {
    if (value === null || value === undefined) return null;
    return new PromotionCodeString(value);
  },
};

