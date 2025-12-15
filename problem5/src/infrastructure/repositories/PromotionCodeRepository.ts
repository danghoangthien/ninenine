import { Repository } from 'typeorm';
import { AppDataSource } from '../database/DataSource';
import { PromotionCode } from '../../domain/entities/PromotionCode';
import { IPromotionCodeRepository, PromotionCodeFilters } from '../../domain/repositories/IPromotionCodeRepository';

export class PromotionCodeRepository implements IPromotionCodeRepository {
  private repository: Repository<PromotionCode>;

  constructor() {
    this.repository = AppDataSource.getRepository(PromotionCode);
  }

  async findById(id: string): Promise<PromotionCode | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    return this.repository.findOne({ 
      where: { id },
      relations: ['createdByUser']
    });
  }

  async findByCode(code: string): Promise<PromotionCode | null> {
    if (!code || code.trim() === '') {
      return null;
    }
    return this.repository.findOne({ 
      where: { code: code.toUpperCase().trim() },
      relations: ['createdByUser']
    });
  }

  async findAll(filters?: PromotionCodeFilters): Promise<PromotionCode[]> {
    const queryBuilder = this.repository.createQueryBuilder('pc');

    if (filters?.status && filters.status.trim() !== '') {
      queryBuilder.andWhere('pc.status = :status', { status: filters.status.trim() });
    }

    if (filters?.createdBy && filters.createdBy.trim() !== '') {
      queryBuilder.andWhere('pc.createdBy = :createdBy', { createdBy: filters.createdBy.trim() });
    }

    if (filters?.code && filters.code.trim() !== '') {
      queryBuilder.andWhere('pc.code ILIKE :code', { code: `%${filters.code.trim()}%` });
    }

    const limit = filters?.limit && filters.limit > 0 
      ? Math.min(Math.max(1, filters.limit), 100) 
      : 20;
    const offset = filters?.offset && filters.offset >= 0 
      ? filters.offset 
      : 0;

    queryBuilder
      .limit(limit)
      .offset(offset)
      .orderBy('pc.createdAt', 'DESC');

    return queryBuilder.getMany();
  }

  async create(promotionCode: PromotionCode): Promise<PromotionCode> {
    const newPromotionCode = this.repository.create(promotionCode);
    return this.repository.save(newPromotionCode);
  }

  async update(promotionCode: PromotionCode): Promise<PromotionCode> {
    return this.repository.save(promotionCode);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}

