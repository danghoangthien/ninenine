import { PromotionCodeStatus, PromotionCodeStatusValue } from '../../../src/domain/value-objects/PromotionCodeStatus';
import { ActiveStatus } from '../../../src/domain/value-objects/status/ActiveStatus';
import { InactiveStatus } from '../../../src/domain/value-objects/status/InactiveStatus';
import { ExpiredStatus } from '../../../src/domain/value-objects/status/ExpiredStatus';

describe('PromotionCodeStatus Value Object - Happy Cases', () => {
  describe('Status creation', () => {
    it('should create ACTIVE status', () => {
      const status = new PromotionCodeStatus(PromotionCodeStatusValue.ACTIVE);
      expect(status.getValue()).toBe(PromotionCodeStatusValue.ACTIVE);
      expect(status.isActive()).toBe(true);
    });

    it('should create INACTIVE status', () => {
      const status = new PromotionCodeStatus(PromotionCodeStatusValue.INACTIVE);
      expect(status.getValue()).toBe(PromotionCodeStatusValue.INACTIVE);
      expect(status.isInactive()).toBe(true);
    });

    it('should create EXPIRED status', () => {
      const status = new PromotionCodeStatus(PromotionCodeStatusValue.EXPIRED);
      expect(status.getValue()).toBe(PromotionCodeStatusValue.EXPIRED);
      expect(status.isExpired()).toBe(true);
    });

    it('should create from string', () => {
      const status = new PromotionCodeStatus('ACTIVE');
      expect(status.getValue()).toBe(PromotionCodeStatusValue.ACTIVE);
    });

    it('should use static constants', () => {
      expect(PromotionCodeStatus.ACTIVE.getValue()).toBe(PromotionCodeStatusValue.ACTIVE);
      expect(PromotionCodeStatus.INACTIVE.getValue()).toBe(PromotionCodeStatusValue.INACTIVE);
      expect(PromotionCodeStatus.EXPIRED.getValue()).toBe(PromotionCodeStatusValue.EXPIRED);
    });
  });

  describe('Status transitions', () => {
    it('should activate from INACTIVE', () => {
      const status = PromotionCodeStatus.INACTIVE;
      expect(status.canActivate()).toBe(true);
      const activated = status.activate();
      expect(activated.getValue()).toBe(PromotionCodeStatusValue.ACTIVE);
    });

    it('should deactivate from ACTIVE', () => {
      const status = PromotionCodeStatus.ACTIVE;
      expect(status.canDeactivate()).toBe(true);
      const deactivated = status.deactivate();
      expect(deactivated.getValue()).toBe(PromotionCodeStatusValue.INACTIVE);
    });

    it('should expire from ACTIVE', () => {
      const status = PromotionCodeStatus.ACTIVE;
      expect(status.canExpire()).toBe(true);
      const expired = status.expire();
      expect(expired.getValue()).toBe(PromotionCodeStatusValue.EXPIRED);
    });

    it('should expire from INACTIVE', () => {
      const status = PromotionCodeStatus.INACTIVE;
      expect(status.canExpire()).toBe(true);
      const expired = status.expire();
      expect(expired.getValue()).toBe(PromotionCodeStatusValue.EXPIRED);
    });
  });

  describe('Status equality', () => {
    it('should consider same status equal', () => {
      const status1 = PromotionCodeStatus.ACTIVE;
      const status2 = PromotionCodeStatus.ACTIVE;
      expect(status1.equals(status2)).toBe(true);
    });

    it('should consider different statuses unequal', () => {
      const status1 = PromotionCodeStatus.ACTIVE;
      const status2 = PromotionCodeStatus.INACTIVE;
      expect(status1.equals(status2)).toBe(false);
    });
  });
});


