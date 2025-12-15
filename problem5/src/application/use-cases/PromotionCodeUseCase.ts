import { PromotionCode, DiscountType } from '../../domain/entities/PromotionCode';
import { IPromotionCodeRepository, PromotionCodeFilters } from '../../domain/repositories/IPromotionCodeRepository';
import { CreatePromotionCodeDTO, UpdatePromotionCodeDTO, PromotionCodeResponseDTO } from '../dtos/PromotionCodeDTO';
import { NotFoundError, ConflictError, ValidationError } from '../../domain/errors/DomainError';
import { PromotionCodeString } from '../../domain/value-objects/PromotionCodeString';
import { Money } from '../../domain/value-objects/Money';
import { PromotionCodeStatus } from '../../domain/value-objects/PromotionCodeStatus';

export class PromotionCodeUseCase {
  constructor(
    private promotionCodeRepository: IPromotionCodeRepository
  ) {}

  async create(dto: CreatePromotionCodeDTO, createdBy: string): Promise<PromotionCodeResponseDTO> {
    const codeString = new PromotionCodeString(dto.code);
    const existingCode = await this.promotionCodeRepository.findByCode(codeString.getValue());
    if (existingCode) {
      throw new ConflictError('Promotion code with this code already exists');
    }

    if (dto.validFrom && dto.validUntil && dto.validFrom > dto.validUntil) {
      throw new ValidationError('ValidFrom date cannot be after ValidUntil date');
    }

    const promotionCode = new PromotionCode();
    promotionCode.code = codeString;
    promotionCode.description = dto.description;
    promotionCode.discountType = dto.discountType;
    promotionCode.discountValue = new Money(dto.discountValue);
    promotionCode.status = dto.status 
      ? new PromotionCodeStatus(dto.status) 
      : PromotionCodeStatus.ACTIVE;
    promotionCode.maxUses = dto.maxUses;
    promotionCode.currentUses = 0;
    promotionCode.validFrom = dto.validFrom;
    promotionCode.validUntil = dto.validUntil;
    promotionCode.createdBy = createdBy;

    const savedPromotionCode = await this.promotionCodeRepository.create(promotionCode);

    return this.toDTO(savedPromotionCode);
  }

  async findAll(filters?: PromotionCodeFilters): Promise<PromotionCodeResponseDTO[]> {
    const normalizedFilters = this.normalizeFilters(filters);
    const promotionCodes = await this.promotionCodeRepository.findAll(normalizedFilters);
    return promotionCodes.map(code => this.toDTO(code));
  }

  private normalizeFilters(filters?: PromotionCodeFilters): PromotionCodeFilters | undefined {
    if (!filters) return undefined;

    const normalized: PromotionCodeFilters = {};
    
    if (filters.status && filters.status.trim() !== '') {
      normalized.status = filters.status.trim();
    }
    
    if (filters.createdBy && filters.createdBy.trim() !== '') {
      normalized.createdBy = filters.createdBy.trim();
    }
    
    if (filters.code && filters.code.trim() !== '') {
      normalized.code = filters.code.trim();
    }
    
    if (filters.limit !== undefined && filters.limit > 0) {
      normalized.limit = Math.min(Math.max(1, filters.limit), 100);
    }
    
    if (filters.offset !== undefined && filters.offset >= 0) {
      normalized.offset = filters.offset;
    }

    return Object.keys(normalized).length > 0 ? normalized : undefined;
  }

  async findById(id: string): Promise<PromotionCodeResponseDTO> {
    const promotionCode = await this.promotionCodeRepository.findById(id);
    if (!promotionCode) {
      throw new NotFoundError('Promotion code not found');
    }
    return this.toDTO(promotionCode);
  }

  async update(id: string, dto: UpdatePromotionCodeDTO): Promise<PromotionCodeResponseDTO> {
    const promotionCode = await this.promotionCodeRepository.findById(id);
    if (!promotionCode) {
      throw new NotFoundError('Promotion code not found');
    }

    if (dto.code && dto.code !== promotionCode.code.getValue()) {
      const codeString = new PromotionCodeString(dto.code);
      const existingCode = await this.promotionCodeRepository.findByCode(codeString.getValue());
      if (existingCode && existingCode.id !== id) {
        throw new ConflictError('Promotion code with this code already exists');
      }
      promotionCode.code = codeString;
    }

    if (dto.description !== undefined) promotionCode.description = dto.description;
    if (dto.discountType !== undefined) promotionCode.discountType = dto.discountType;
    if (dto.discountValue !== undefined) promotionCode.discountValue = new Money(dto.discountValue);
    if (dto.status !== undefined) promotionCode.status = new PromotionCodeStatus(dto.status);
    if (dto.maxUses !== undefined) promotionCode.maxUses = dto.maxUses;
    
    if (dto.validFrom !== undefined) promotionCode.validFrom = dto.validFrom;
    if (dto.validUntil !== undefined) promotionCode.validUntil = dto.validUntil;
    
    const validFrom = dto.validFrom !== undefined ? dto.validFrom : promotionCode.validFrom;
    const validUntil = dto.validUntil !== undefined ? dto.validUntil : promotionCode.validUntil;
    if (validFrom && validUntil && validFrom > validUntil) {
      throw new ValidationError('ValidFrom date cannot be after ValidUntil date');
    }

    const updatedPromotionCode = await this.promotionCodeRepository.update(promotionCode);
    return this.toDTO(updatedPromotionCode);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.promotionCodeRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError('Promotion code not found');
    }
  }

  private toDTO(promotionCode: PromotionCode): PromotionCodeResponseDTO {
    return {
      id: promotionCode.id,
      code: promotionCode.code.getValue(),
      description: promotionCode.description,
      discountType: promotionCode.discountType,
      discountValue: promotionCode.discountValue.getAmount(),
      status: promotionCode.status.getValue(),
      maxUses: promotionCode.maxUses,
      currentUses: promotionCode.currentUses,
      validFrom: promotionCode.validFrom,
      validUntil: promotionCode.validUntil,
      createdBy: promotionCode.createdBy,
      createdAt: promotionCode.createdAt,
      updatedAt: promotionCode.updatedAt,
    };
  }
}

