import { Money } from '../../../src/domain/value-objects/Money';
import { ValidationError } from '../../../src/domain/errors/DomainError';

describe('Money Value Object - Happy Cases', () => {
  describe('Valid money creation', () => {
    it('should create money with valid amount', () => {
      const money = new Money(100);
      expect(money.getAmount()).toBe(100);
      expect(money.getCurrency()).toBe('USD');
    });

    it('should create money with custom currency', () => {
      const money = new Money(50, 'EUR');
      expect(money.getAmount()).toBe(50);
      expect(money.getCurrency()).toBe('EUR');
    });

    it('should round to 2 decimal places', () => {
      const money = new Money(99.999);
      expect(money.getAmount()).toBe(100);
    });

    it('should handle zero amount', () => {
      const money = new Money(0);
      expect(money.getAmount()).toBe(0);
    });
  });

  describe('Money operations', () => {
    it('should add two money amounts', () => {
      const money1 = new Money(100);
      const money2 = new Money(50);
      const result = money1.add(money2);
      expect(result.getAmount()).toBe(150);
    });

    it('should subtract two money amounts', () => {
      const money1 = new Money(100);
      const money2 = new Money(30);
      const result = money1.subtract(money2);
      expect(result.getAmount()).toBe(70);
    });

    it('should multiply money by factor', () => {
      const money = new Money(100);
      const result = money.multiply(1.5);
      expect(result.getAmount()).toBe(150);
    });

    it('should calculate percentage discount', () => {
      const money = new Money(100);
      const discount = money.percentage(20);
      expect(discount.getAmount()).toBe(20);
    });

    it('should return minimum of two amounts', () => {
      const money1 = new Money(100);
      const money2 = new Money(50);
      const result = money1.min(money2);
      expect(result.getAmount()).toBe(50);
    });
  });

  describe('Money comparison', () => {
    it('should compare money amounts correctly', () => {
      const money1 = new Money(100);
      const money2 = new Money(50);
      
      expect(money1.isGreaterThan(money2)).toBe(true);
      expect(money2.isGreaterThan(money1)).toBe(false);
    });

    it('should consider equal amounts', () => {
      const money1 = new Money(100);
      const money2 = new Money(100);
      expect(money1.equals(money2)).toBe(true);
    });
  });
});

