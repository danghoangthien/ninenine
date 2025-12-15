import { PromotionCode } from '../entities/PromotionCode';
import { Money } from '../value-objects/Money';

export class PromotionCodeService {
  validatePromotionCode(promotionCode: PromotionCode): boolean {
    return promotionCode.isValid();
  }

  calculateDiscount(promotionCode: PromotionCode, originalAmount: Money): Money {
    return promotionCode.calculateDiscount(originalAmount);
  }
}

