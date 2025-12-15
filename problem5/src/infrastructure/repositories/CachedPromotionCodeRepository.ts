import { PromotionCode } from '../../domain/entities/PromotionCode';
import { IPromotionCodeRepository, PromotionCodeFilters } from '../../domain/repositories/IPromotionCodeRepository';
import { cacheService } from '../cache/CacheService';
import config from '../config';

export class CachedPromotionCodeRepository implements IPromotionCodeRepository {
  constructor(private repository: IPromotionCodeRepository) {}

  private getCacheKey(id: string): string {
    return `promotion_code:${id}`;
  }

  private getCodeCacheKey(code: string): string {
    return `promotion_code:code:${code.toUpperCase()}`;
  }

  private getListCacheKey(filters?: PromotionCodeFilters): string {
    if (!filters || Object.keys(filters).length === 0) {
      return 'promotion_codes:list:all';
    }
    
    const normalizedFilters: PromotionCodeFilters = {};
    if (filters.status) normalizedFilters.status = filters.status;
    if (filters.createdBy) normalizedFilters.createdBy = filters.createdBy;
    if (filters.code) normalizedFilters.code = filters.code;
    
    const filterStr = JSON.stringify(normalizedFilters, Object.keys(normalizedFilters).sort());
    return `promotion_codes:list:${filterStr}`;
  }

  async findById(id: string): Promise<PromotionCode | null> {
    if (!id || id.trim() === '') {
      return null;
    }

    const cacheKey = this.getCacheKey(id);
    try {
      const cached = await cacheService.get<PromotionCode>(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (error) {
      console.error('Cache get error in findById:', error);
    }

    const result = await this.repository.findById(id);
    if (result) {
      try {
        const ttl = config.get<number>('redis.ttl') || 3600;
        await cacheService.set(cacheKey, result, ttl);
      } catch (error) {
        console.error('Cache set error in findById:', error);
      }
    }
    return result;
  }

  async findByCode(code: string): Promise<PromotionCode | null> {
    if (!code || code.trim() === '') {
      return null;
    }

    const cacheKey = this.getCodeCacheKey(code);
    try {
      const cached = await cacheService.get<PromotionCode>(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (error) {
      console.error('Cache get error in findByCode:', error);
    }

    const result = await this.repository.findByCode(code);
    if (result) {
      try {
        const ttl = config.get<number>('redis.ttl') || 3600;
        await cacheService.set(cacheKey, result, ttl);
      } catch (error) {
        console.error('Cache set error in findByCode:', error);
      }
    }
    return result;
  }

  async findAll(filters?: PromotionCodeFilters): Promise<PromotionCode[]> {
    const cacheKey = this.getListCacheKey(filters);
    try {
      const cached = await cacheService.get<PromotionCode[]>(cacheKey);
      if (cached) {
        return cached;
      }
    } catch (error) {
      console.error('Cache get error in findAll:', error);
    }

    const result = await this.repository.findAll(filters);
    
    try {
      const hasFilters = filters && Object.keys(filters).length > 0;
      const baseTtl = config.get<number>('redis.ttl') || 300;
      const ttl = hasFilters 
        ? Math.min(baseTtl, 180) 
        : Math.min(baseTtl, 300);
      
      await cacheService.set(cacheKey, result, ttl);
    } catch (error) {
      console.error('Cache set error in findAll:', error);
    }
    
    return result;
  }

  async create(promotionCode: PromotionCode): Promise<PromotionCode> {
    const result = await this.repository.create(promotionCode);
    
    try {
      const ttl = config.get<number>('redis.ttl') || 3600;
      await Promise.all([
        cacheService.set(this.getCacheKey(result.id), result, ttl),
        cacheService.set(this.getCodeCacheKey(result.code.getValue()), result, ttl),
      ]);
    } catch (error) {
      console.error('Cache set error in create:', error);
    }
    
    try {
      await this.invalidateAllListCaches();
    } catch (error) {
      console.error('Cache invalidation error in create:', error);
    }
    
    return result;
  }

  async update(promotionCode: PromotionCode): Promise<PromotionCode> {
    const result = await this.repository.update(promotionCode);
    
    try {
      const ttl = config.get<number>('redis.ttl') || 3600;
      await Promise.all([
        cacheService.set(this.getCacheKey(result.id), result, ttl),
        cacheService.set(this.getCodeCacheKey(result.code.getValue()), result, ttl),
      ]);
    } catch (error) {
      console.error('Cache set error in update:', error);
    }
    
    try {
      await this.invalidateAllListCaches();
    } catch (error) {
      console.error('Cache invalidation error in update:', error);
    }
    
    return result;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    if (deleted) {
      try {
        await Promise.all([
          cacheService.delete(this.getCacheKey(id)),
          this.invalidateAllListCaches(),
        ]);
      } catch (error) {
        console.error('Cache deletion error in delete:', error);
      }
    }
    return deleted;
  }


  private async invalidateAllListCaches(): Promise<void> {
    const deletions: Promise<void>[] = [
      cacheService.delete(this.getListCacheKey()),
    ];
    
    const commonFilters: PromotionCodeFilters[] = [
      { status: 'ACTIVE' },
      { status: 'INACTIVE' },
      { status: 'EXPIRED' },
    ];
    
    for (const filter of commonFilters) {
      deletions.push(cacheService.delete(this.getListCacheKey(filter)));
    }
    
    await Promise.all(deletions);
  }
}

