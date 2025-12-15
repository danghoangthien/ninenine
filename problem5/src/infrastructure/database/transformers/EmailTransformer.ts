import { ValueTransformer } from 'typeorm';
import { Email } from '../../../domain/value-objects/Email';

export const emailTransformer: ValueTransformer = {
  to(value: Email | string | null): string | null {
    if (value === null || value === undefined) return null;
    if (value instanceof Email) return value.getValue();
    return value;
  },
  from(value: string | null): Email | null {
    if (value === null || value === undefined) return null;
    return new Email(value);
  },
};

