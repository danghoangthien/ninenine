import { StatusValueObject } from './StatusValueObject';
import { InactiveStatus } from './InactiveStatus';
import { ExpiredStatus } from './ExpiredStatus';

export class ActiveStatus extends StatusValueObject {
  private static readonly VALUE = 'ACTIVE';
  
  getValue(): string {
    return ActiveStatus.VALUE;
  }
  
  toString(): string {
    return ActiveStatus.VALUE;
  }
  
  canTransitionTo(target: StatusValueObject): boolean {
    return target instanceof InactiveStatus || target instanceof ExpiredStatus;
  }
  
  deactivate(): InactiveStatus {
    return new InactiveStatus();
  }
  
  expire(): ExpiredStatus {
    return new ExpiredStatus();
  }
  
  isActive(): boolean {
    return true;
  }
  
  isInactive(): boolean {
    return false;
  }
  
  isExpired(): boolean {
    return false;
  }
}

