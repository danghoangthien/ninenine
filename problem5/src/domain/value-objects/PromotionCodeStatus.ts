import { ValidationError } from '../errors/DomainError';
import { StatusValueObject } from './status/StatusValueObject';
import { ActiveStatus } from './status/ActiveStatus';
import { InactiveStatus } from './status/InactiveStatus';
import { ExpiredStatus } from './status/ExpiredStatus';

export enum PromotionCodeStatusValue {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED'
}

export class PromotionCodeStatus {
  private readonly status: StatusValueObject;

  constructor(value: PromotionCodeStatusValue | string | StatusValueObject) {
    if (value instanceof StatusValueObject) {
      this.status = value;
      return;
    }

    const statusString = typeof value === 'string' ? value : value;
    switch (statusString) {
      case PromotionCodeStatusValue.ACTIVE:
      case 'ACTIVE':
        this.status = new ActiveStatus();
        break;
      case PromotionCodeStatusValue.INACTIVE:
      case 'INACTIVE':
        this.status = new InactiveStatus();
        break;
      case PromotionCodeStatusValue.EXPIRED:
      case 'EXPIRED':
        this.status = new ExpiredStatus();
        break;
      default:
        throw new ValidationError(`Invalid promotion code status: ${statusString}`);
    }
  }

  static ACTIVE = new PromotionCodeStatus(PromotionCodeStatusValue.ACTIVE);
  static INACTIVE = new PromotionCodeStatus(PromotionCodeStatusValue.INACTIVE);
  static EXPIRED = new PromotionCodeStatus(PromotionCodeStatusValue.EXPIRED);

  getValue(): PromotionCodeStatusValue {
    return this.status.getValue() as PromotionCodeStatusValue;
  }

  toString(): string {
    return this.status.toString();
  }

  equals(other: PromotionCodeStatus): boolean {
    return this.status.equals(other.status);
  }

  isActive(): boolean {
    return this.status instanceof ActiveStatus;
  }

  isInactive(): boolean {
    return this.status instanceof InactiveStatus;
  }

  isExpired(): boolean {
    return this.status instanceof ExpiredStatus;
  }

  canActivate(): boolean {
    return this.status instanceof InactiveStatus;
  }

  canDeactivate(): boolean {
    return this.status instanceof ActiveStatus;
  }

  canExpire(): boolean {
    return this.status instanceof ActiveStatus || this.status instanceof InactiveStatus;
  }

  activate(): PromotionCodeStatus {
    if (this.status instanceof InactiveStatus) {
      return new PromotionCodeStatus(this.status.activate());
    }
    throw new ValidationError(`Cannot activate status from ${this.status.getValue()}`);
  }

  deactivate(): PromotionCodeStatus {
    if (this.status instanceof ActiveStatus) {
      return new PromotionCodeStatus(this.status.deactivate());
    }
    throw new ValidationError(`Cannot deactivate status from ${this.status.getValue()}`);
  }

  expire(): PromotionCodeStatus {
    if (this.status instanceof ActiveStatus) {
      return new PromotionCodeStatus(this.status.expire());
    }
    if (this.status instanceof InactiveStatus) {
      return new PromotionCodeStatus(this.status.expire());
    }
    return this;
  }

  canTransitionTo(target: PromotionCodeStatus): boolean {
    return this.status.canTransitionTo(target.status);
  }
}
