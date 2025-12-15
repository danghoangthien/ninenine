import { Email } from '../../../src/domain/value-objects/Email';
import { ValidationError } from '../../../src/domain/errors/DomainError';

describe('Email Value Object - Happy Cases', () => {
  describe('Valid email creation', () => {
    it('should create email with valid format', () => {
      const email = new Email('test@example.com');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should normalize email to lowercase', () => {
      const email = new Email('TEST@EXAMPLE.COM');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should handle email with subdomain', () => {
      const email = new Email('user@mail.example.com');
      expect(email.getValue()).toBe('user@mail.example.com');
    });

    it('should handle email with plus sign', () => {
      const email = new Email('user+tag@example.com');
      expect(email.getValue()).toBe('user+tag@example.com');
    });

    it('should handle email with numbers', () => {
      const email = new Email('user123@example123.com');
      expect(email.getValue()).toBe('user123@example123.com');
    });
  });

  describe('Email equality', () => {
    it('should consider emails equal if values match', () => {
      const email1 = new Email('test@example.com');
      const email2 = new Email('TEST@EXAMPLE.COM');
      expect(email1.equals(email2)).toBe(true);
    });

    it('should consider emails different if values differ', () => {
      const email1 = new Email('test1@example.com');
      const email2 = new Email('test2@example.com');
      expect(email1.equals(email2)).toBe(false);
    });
  });

  describe('Email validation', () => {
    it('should accept valid email formats', () => {
      expect(() => new Email('test@example.com')).not.toThrow();
      expect(() => new Email('user.name@example.co.uk')).not.toThrow();
      expect(() => new Email('user+tag@example.com')).not.toThrow();
    });

    it('should reject invalid email format', () => {
      expect(() => new Email('invalid')).toThrow();
      expect(() => new Email('@example.com')).toThrow();
      expect(() => new Email('test@')).toThrow();
      expect(() => new Email('test example.com')).toThrow();
    });
  });
});

