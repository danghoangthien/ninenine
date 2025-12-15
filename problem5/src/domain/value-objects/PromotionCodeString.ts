import { ValidationError } from '../errors/DomainError';

export class PromotionCodeString {
  private readonly value: string;

  constructor(code: string) {
    if (!this.isValid(code)) {
      throw new ValidationError(
        'Promotion code must be 3-50 characters and contain only uppercase letters, numbers, hyphens, and underscores'
      );
    }
    this.value = code.toUpperCase();
  }

  private isValid(code: string): boolean {
    if (code.length < 3 || code.length > 50) {
      return false;
    }
    const codeRegex = /^[A-Z0-9_-]+$/;
    return codeRegex.test(code.toUpperCase());
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return this.value;
  }

  equals(other: PromotionCodeString): boolean {
    return this.value === other.value;
  }
}

