import { ValueTransformer } from 'typeorm';
import { Money } from '../../../domain/value-objects/Money';

export const moneyTransformer: ValueTransformer = {
  to(value: Money | number | null): number | null {
    if (value === null || value === undefined) return null;
    if (value instanceof Money) return value.getAmount();
    return value;
  },
  from(value: number | null): Money | null {
    if (value === null || value === undefined) return null;
    return new Money(value);
  },
};

