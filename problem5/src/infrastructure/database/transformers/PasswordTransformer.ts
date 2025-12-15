import { ValueTransformer } from 'typeorm';
import { Password } from '../../../domain/value-objects/Password';

export const passwordTransformer: ValueTransformer = {
  to(value: Password | string | null): string | null {
    if (value === null || value === undefined) return null;
    if (value instanceof Password) return value.getValue();
    return value;
  },
  from(value: string | null): Password | null {
    if (value === null || value === undefined) return null;
    return Password.fromHashed(value);
  },
};

