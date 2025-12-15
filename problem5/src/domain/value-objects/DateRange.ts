import { ValidationError } from '../errors/DomainError';

export class DateRange {
  private readonly startDate?: Date;
  private readonly endDate?: Date;

  constructor(startDate?: Date, endDate?: Date) {
    if (startDate && endDate && startDate > endDate) {
      throw new ValidationError('Start date must be before or equal to end date');
    }
    this.startDate = startDate;
    this.endDate = endDate;
  }

  getStartDate(): Date | undefined {
    return this.startDate;
  }

  getEndDate(): Date | undefined {
    return this.endDate;
  }

  isActive(): boolean {
    const now = new Date();
    
    if (this.startDate && now < this.startDate) {
      return false;
    }
    
    if (this.endDate && now > this.endDate) {
      return false;
    }
    
    return true;
  }

  contains(date: Date): boolean {
    if (this.startDate && date < this.startDate) {
      return false;
    }
    if (this.endDate && date > this.endDate) {
      return false;
    }
    return true;
  }

  getDurationInDays(): number | null {
    if (!this.startDate || !this.endDate) {
      return null;
    }
    const diffTime = this.endDate.getTime() - this.startDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  equals(other: DateRange): boolean {
    const startEqual = this.startDate?.getTime() === other.startDate?.getTime();
    const endEqual = this.endDate?.getTime() === other.endDate?.getTime();
    return startEqual && endEqual;
  }
}

