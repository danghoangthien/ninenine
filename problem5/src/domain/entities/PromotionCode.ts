import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';
import { PromotionCodeString } from '../value-objects/PromotionCodeString';
import { Money } from '../value-objects/Money';
import { DateRange } from '../value-objects/DateRange';
import { PromotionCodeStatus } from '../value-objects/PromotionCodeStatus';
import { promotionCodeStringTransformer } from '../../infrastructure/database/transformers/PromotionCodeStringTransformer';
import { moneyTransformer } from '../../infrastructure/database/transformers/MoneyTransformer';
import { promotionCodeStatusTransformer } from '../../infrastructure/database/transformers/PromotionCodeStatusTransformer';

export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED_AMOUNT = 'FIXED_AMOUNT'
}

@Entity('promotion_codes')
export class PromotionCode {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, transformer: promotionCodeStringTransformer })
  code!: PromotionCodeString;

  @Column()
  description!: string;

  @Column({
    type: 'simple-enum',
    enum: DiscountType,
    default: DiscountType.PERCENTAGE
  })
  discountType!: DiscountType;

  @Column('decimal', { precision: 10, scale: 2, transformer: moneyTransformer })
  discountValue!: Money;

  @Column({
    type: 'simple-enum',
    enum: ['ACTIVE', 'INACTIVE', 'EXPIRED'],
    default: 'ACTIVE',
    transformer: promotionCodeStatusTransformer
  })
  status!: PromotionCodeStatus;

  @Column({ nullable: true })
  maxUses?: number;

  @Column({ default: 0 })
  currentUses!: number;

  @Column({ type: 'timestamp', nullable: true })
  validFrom?: Date;

  @Column({ type: 'timestamp', nullable: true })
  validUntil?: Date;

  getDateRange(): DateRange {
    return new DateRange(this.validFrom, this.validUntil);
  }

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser!: User;

  @Column()
  createdBy!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  isValid(): boolean {
    const dateRange = this.getDateRange();
    if (!dateRange.isActive()) {
      return false;
    }

    if (!this.status.isActive()) {
      return false;
    }

    if (this.maxUses && this.currentUses >= this.maxUses) {
      return false;
    }

    return true;
  }

  calculateDiscount(originalAmount: Money): Money {
    if (!this.isValid()) {
      return new Money(0);
    }

    if (this.discountType === DiscountType.PERCENTAGE) {
      return originalAmount.percentage(this.discountValue.getAmount());
    } else {
      return originalAmount.min(this.discountValue);
    }
  }

  canBeUsed(): boolean {
    return this.isValid();
  }

  incrementUsage(): void {
    this.currentUses += 1;
  }

  activate(): void {
    this.status = this.status.activate();
  }

  deactivate(): void {
    this.status = this.status.deactivate();
  }

  expire(): void {
    this.status = this.status.expire();
  }

  canActivate(): boolean {
    return this.status.canActivate();
  }

  canDeactivate(): boolean {
    return this.status.canDeactivate();
  }
}

