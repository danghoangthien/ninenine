import { StatusValueObject } from './StatusValueObject';
import { ValidationError } from '../../errors/DomainError';

export class ExpiredStatus extends StatusValueObject {
  private static readonly VALUE = 'EXPIRED';
  
  getValue(): string {
    return ExpiredStatus.VALUE;
  }
  
  toString(): string {
    return ExpiredStatus.VALUE;
  }
  
  canTransitionTo(target: StatusValueObject): boolean {
    return false;
  }
  
  isActive(): boolean {
    return false;
  }
  
  isInactive(): boolean {
    return false;
  }
  
  isExpired(): boolean {
    return true;
  }
  
  cannotTransition(): void {
    throw new ValidationError('Cannot transition from EXPIRED status');
  }
}

