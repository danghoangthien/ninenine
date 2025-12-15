import { PromotionCodeUseCase } from '../../../src/application/use-cases/PromotionCodeUseCase';
import { PromotionCode, DiscountType } from '../../../src/domain/entities/PromotionCode';
import { IPromotionCodeRepository } from '../../../src/domain/repositories/IPromotionCodeRepository';
import { PromotionCodeString } from '../../../src/domain/value-objects/PromotionCodeString';
import { Money } from '../../../src/domain/value-objects/Money';
import { PromotionCodeStatus } from '../../../src/domain/value-objects/PromotionCodeStatus';

describe('PromotionCodeUseCase - Happy Cases', () => {
  let promotionCodeUseCase: PromotionCodeUseCase;
  let mockRepository: jest.Mocked<IPromotionCodeRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;

    promotionCodeUseCase = new PromotionCodeUseCase(mockRepository);
  });

  describe('create', () => {
    it('should create a promotion code successfully', async () => {
      const createDTO = {
        code: 'SUMMER2024',
        description: 'Summer discount',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 20,
        status: 'ACTIVE',
        maxUses: 1000,
      };

      const userId = 'user-id-123';

      mockRepository.findByCode.mockResolvedValue(null);

      const mockPromotionCode = new PromotionCode();
      mockPromotionCode.id = 'promo-id-123';
      mockPromotionCode.code = new PromotionCodeString('SUMMER2024');
      mockPromotionCode.description = 'Summer discount';
      mockPromotionCode.discountType = DiscountType.PERCENTAGE;
      mockPromotionCode.discountValue = new Money(20);
      mockPromotionCode.status = PromotionCodeStatus.ACTIVE;
      mockPromotionCode.maxUses = 1000;
      mockPromotionCode.currentUses = 0;
      mockPromotionCode.createdBy = userId;
      mockPromotionCode.createdAt = new Date();
      mockPromotionCode.updatedAt = new Date();

      mockRepository.create.mockResolvedValue(mockPromotionCode);

      const result = await promotionCodeUseCase.create(createDTO, userId);

      expect(result.id).toBe('promo-id-123');
      expect(result.code).toBe('SUMMER2024');
      expect(result.description).toBe('Summer discount');
      expect(result.discountType).toBe(DiscountType.PERCENTAGE);
      expect(result.discountValue).toBe(20);
      expect(result.status).toBe('ACTIVE');
      expect(result.maxUses).toBe(1000);
      expect(result.currentUses).toBe(0);
      expect(result.createdBy).toBe(userId);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findById', () => {
    it('should find promotion code by id', async () => {
      const mockPromotionCode = new PromotionCode();
      mockPromotionCode.id = 'promo-id-123';
      mockPromotionCode.code = new PromotionCodeString('SUMMER2024');
      mockPromotionCode.description = 'Summer discount';
      mockPromotionCode.discountType = DiscountType.PERCENTAGE;
      mockPromotionCode.discountValue = new Money(20);
      mockPromotionCode.status = PromotionCodeStatus.ACTIVE;
      mockPromotionCode.createdBy = 'user-id-123';
      mockPromotionCode.createdAt = new Date();
      mockPromotionCode.updatedAt = new Date();

      mockRepository.findById.mockResolvedValue(mockPromotionCode);

      const result = await promotionCodeUseCase.findById('promo-id-123');

      expect(result.id).toBe('promo-id-123');
      expect(result.code).toBe('SUMMER2024');
      expect(mockRepository.findById).toHaveBeenCalledWith('promo-id-123');
    });
  });

  describe('findAll', () => {
    it('should find all promotion codes', async () => {
      const mockPromotionCode1 = new PromotionCode();
      mockPromotionCode1.id = 'promo-id-1';
      mockPromotionCode1.code = new PromotionCodeString('CODE1');
      mockPromotionCode1.description = 'Description 1';
      mockPromotionCode1.discountType = DiscountType.PERCENTAGE;
      mockPromotionCode1.discountValue = new Money(10);
      mockPromotionCode1.status = PromotionCodeStatus.ACTIVE;
      mockPromotionCode1.currentUses = 0;
      mockPromotionCode1.createdBy = 'user-id-123';
      mockPromotionCode1.createdAt = new Date();
      mockPromotionCode1.updatedAt = new Date();

      const mockPromotionCode2 = new PromotionCode();
      mockPromotionCode2.id = 'promo-id-2';
      mockPromotionCode2.code = new PromotionCodeString('CODE2');
      mockPromotionCode2.description = 'Description 2';
      mockPromotionCode2.discountType = DiscountType.PERCENTAGE;
      mockPromotionCode2.discountValue = new Money(20);
      mockPromotionCode2.status = PromotionCodeStatus.ACTIVE;
      mockPromotionCode2.currentUses = 0;
      mockPromotionCode2.createdBy = 'user-id-123';
      mockPromotionCode2.createdAt = new Date();
      mockPromotionCode2.updatedAt = new Date();

      mockRepository.findAll.mockResolvedValue([mockPromotionCode1, mockPromotionCode2]);

      const result = await promotionCodeUseCase.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].code).toBe('CODE1');
      expect(result[1].code).toBe('CODE2');
    });

    it('should find promotion codes with filters', async () => {
      const filters = { status: 'ACTIVE' };
      const mockPromotionCode = new PromotionCode();
      mockPromotionCode.id = 'promo-id-1';
      mockPromotionCode.code = new PromotionCodeString('CODE1');
      mockPromotionCode.description = 'Description';
      mockPromotionCode.discountType = DiscountType.PERCENTAGE;
      mockPromotionCode.discountValue = new Money(15);
      mockPromotionCode.status = PromotionCodeStatus.ACTIVE;
      mockPromotionCode.currentUses = 0;
      mockPromotionCode.createdBy = 'user-id-123';
      mockPromotionCode.createdAt = new Date();
      mockPromotionCode.updatedAt = new Date();

      mockRepository.findAll.mockResolvedValue([mockPromotionCode]);

      const result = await promotionCodeUseCase.findAll(filters);

      expect(result).toHaveLength(1);
      expect(mockRepository.findAll).toHaveBeenCalledWith(filters);
    });
  });

  describe('update', () => {
    it('should update promotion code successfully', async () => {
      const existingCode = new PromotionCode();
      existingCode.id = 'promo-id-123';
      existingCode.code = new PromotionCodeString('OLDCODE');
      existingCode.description = 'Old description';
      existingCode.discountType = DiscountType.PERCENTAGE;
      existingCode.discountValue = new Money(10);
      existingCode.status = PromotionCodeStatus.ACTIVE;
      existingCode.createdBy = 'user-id-123';
      existingCode.createdAt = new Date();
      existingCode.updatedAt = new Date();

      mockRepository.findById.mockResolvedValue(existingCode);
      mockRepository.findByCode.mockResolvedValue(null);

      const updatedCode = new PromotionCode();
      updatedCode.id = existingCode.id;
      updatedCode.code = existingCode.code;
      updatedCode.description = 'New description';
      updatedCode.discountType = existingCode.discountType;
      updatedCode.discountValue = new Money(20);
      updatedCode.status = existingCode.status;
      updatedCode.createdBy = existingCode.createdBy;
      updatedCode.createdAt = existingCode.createdAt;
      updatedCode.updatedAt = new Date();

      mockRepository.update.mockResolvedValue(updatedCode);

      const updateDTO = {
        description: 'New description',
        discountValue: 20,
      };

      const result = await promotionCodeUseCase.update('promo-id-123', updateDTO);

      expect(result.description).toBe('New description');
      expect(result.discountValue).toBe(20);
      expect(mockRepository.update).toHaveBeenCalledTimes(1);
    });
  });

  describe('delete', () => {
    it('should delete promotion code successfully', async () => {
      mockRepository.delete.mockResolvedValue(true);

      await promotionCodeUseCase.delete('promo-id-123');

      expect(mockRepository.delete).toHaveBeenCalledWith('promo-id-123');
    });
  });
});

