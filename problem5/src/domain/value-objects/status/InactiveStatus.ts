import { StatusValueObject } from './StatusValueObject';
import { ActiveStatus } from './ActiveStatus';
import { ExpiredStatus } from './ExpiredStatus';

export class InactiveStatus extends StatusValueObject {
  private static readonly VALUE = 'INACTIVE';
  
  getValue(): string {
    return InactiveStatus.VALUE;
  }
  
  toString(): string {
    return InactiveStatus.VALUE;
  }
  
  canTransitionTo(target: StatusValueObject): boolean {
    return target instanceof ActiveStatus || target instanceof ExpiredStatus;
  }
  
  activate(): ActiveStatus {
    return new ActiveStatus();
  }
  
  expire(): ExpiredStatus {
    return new ExpiredStatus();
  }
  
  isActive(): boolean {
    return false;
  }
  
  isInactive(): boolean {
    return true;
  }
  
  isExpired(): boolean {
    return false;
  }
}

