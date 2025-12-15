import { ValidationError } from '../errors/DomainError';

export class Password {
  private readonly value: string;

  constructor(password: string, isHashed: boolean = false) {
    if (!isHashed && !this.isValid(password)) {
      throw new ValidationError(
        'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, and one number'
      );
    }
    this.value = password;
  }

  private isValid(password: string): boolean {
    if (password.length < 8 || password.length > 100) {
      return false;
    }
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasUpperCase && hasLowerCase && hasNumber;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return '[REDACTED]';
  }

  equals(other: Password): boolean {
    return this.value === other.value;
  }

  static fromHashed(hashedPassword: string): Password {
    return new Password(hashedPassword, true);
  }
}

