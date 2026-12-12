import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Catalog } from './catalog.entity';
import type { SortType } from './types/SortType';
import { timingSafeEqual } from 'crypto';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Catalog)
    private readonly catalogRepository: Repository<Catalog>,
  ) { }

  private sortByUtil(sortBy: string | undefined): [field: string, order: SortType] {
    let field = 'catalog.createdAt';
    let order = 'ASC' as SortType;
    switch (sortBy) {
      case 'price-asc':
        field = 'catalog.cost';
        order = 'ASC';
        break;
      case 'price-desc':
        field = 'catalog.cost';
        order = 'DESC';
        break;
      case 'title-asc':
        field = 'catalog.title';
        order = 'ASC';
        break;
      case 'title-desc':
        field = 'catalog.title';
        order = 'DESC';
        break;
      case 'createdAt-asc':
        field = 'catalog.createdAt';
        order = 'ASC';
        break;
      case 'createdAt-desc':
        field = 'catalog.createdAt';
        order = 'DESC';
        break;
      case 'default':
        break;
    }
    return [field, order]
  }

  private adminPasswordValid(candidate?: string): boolean {
    const expected = process.env.ADMIN_PASSWORD;

    if (!expected) {
      throw new InternalServerErrorException(
        'ADMIN_PASSWORD is not configured',
      );
    }

    if (!candidate) {
      return false;
    }

    const candidateBuffer = Buffer.from(candidate);
    const expectedBuffer = Buffer.from(expected);

    return (
      candidateBuffer.length === expectedBuffer.length &&
      timingSafeEqual(candidateBuffer, expectedBuffer)
    );
  }

  async isAdminPasswordValid(candidate?: string): Promise<boolean> {
    return this.adminPasswordValid(candidate);
  }

  async createCatalogItem(catalogData: Partial<Catalog>): Promise<Catalog> {
    const catalog = this.catalogRepository.create(catalogData);
    return this.catalogRepository.save(catalog);
  }

  async getCatalogItemForPreviewById(id: string): Promise<Partial<Catalog> | null> {
    return this.catalogRepository.findOne(
      {
        where: { id },
        select: {
          title: true,
          cost: true,
          imageUrl: true,
        },
      }
    );
  }

  async getCatalogItemsByUserId(userId: string): Promise<Catalog[]> {
    console.log('Fetching catalog items for userId:', userId);
    return this.catalogRepository.find({
      where: { createdBy: userId },
    });
  }

  async getAllCatalogItemsForPreview(
    page: number,
    limit: number,
    search?: string,
    isHot?: string,
    minPrice?: number,
    maxPrice?: number,
    sortBy?: string,
    category?: string[],
  ): Promise<{
    items: Partial<Catalog>[];
    totalItems: number;
    totalPages: number;
    currentPage: number;
  }> {
    const currentPage =
      Number.isInteger(page) && page > 0
        ? page
        : 1;
    const pageSize =
      Number.isInteger(limit) && limit > 0
        ? Math.min(limit, 1001)
        : 30;

    const isHotParam = isHot === 'true' ? true : false;

    const categories = Array.isArray(category) ? category : category ? [category] : [];

    const qb = this.catalogRepository.createQueryBuilder('catalog')
      .select([
        'catalog.id',
        'catalog.title',
        'catalog.cost',
        'catalog.imageUrl',
        'catalog.quantity',
        'catalog.category',
        'catalog.createdBy',
      ])

    console.log('isHot:', isHot);

    if (isHotParam) {
      qb.andWhere('catalog.quantity <= 10 and catalog.quantity > 0');
    }

    if (search) {
      qb.andWhere('catalog.title ILIKE :search', { search: `%${search}%` });
    }

    if (minPrice) {
      qb.andWhere('catalog.cost >= :minPrice', { minPrice });
    }

    if (maxPrice) {
      qb.andWhere('catalog.cost <= :maxPrice', { maxPrice });
    }

    if (categories.length) {
      qb.andWhere('catalog.category IN (:...categories)', { categories });
    }

    const [field, order] = this.sortByUtil(sortBy);
    console.log('Sorting by:', field, order);

    qb.orderBy(field, order)
      .skip((currentPage - 1) * pageSize)
      .take(pageSize);

    const [items, totalItems] = await qb.getManyAndCount();

    return {
      items,
      totalItems,
      totalPages: Math.ceil(totalItems / pageSize),
      currentPage,
    };
  }

  async getSpecificCatalogItemById(id: string): Promise<Catalog | null> {
    return this.catalogRepository.findOne({ where: { id } });
  }

  async getCatalogItemsByIds(ids: string[]): Promise<Catalog[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.catalogRepository.find({
      where: { id: In(ids) },
    });
  }

  async updateCatalogItemById(id: string, updateData: Partial<Catalog>): Promise<Catalog | null> {
    const catalogItem = await this.catalogRepository.findOne({ where: { id } });
    if (!catalogItem) {
      return null;
    }
    Object.assign(catalogItem, updateData);
    return this.catalogRepository.save(catalogItem);
  }

  async deleteCatalogItemById(id: string): Promise<boolean> {
    const catalogItem = await this.catalogRepository.findOne({ where: { id } });
    if (!catalogItem) {
      return false;
    }
    await this.catalogRepository.remove(catalogItem);
    return true;
  }

  async updateQuantities(
    items: Array<{ item_id: string; quantity: number }>,
  ): Promise<{ success: true }> {
    const updatePromises = items.map(async (item) => {
      const catalogItem = await this.catalogRepository.findOne({
        where: { id: item.item_id },
      });

      if (!catalogItem) {
        throw new Error(`Catalog item with ID ${item.item_id} not found.`);
      }

      catalogItem.quantity = item.quantity;
      await this.catalogRepository.save(catalogItem);
    });

    await Promise.all(updatePromises);

    return { success: true };
  }
}