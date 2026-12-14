import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Catalog } from './catalog.entity';
import type { SortType } from './types/SortType';
import { PaginatedCatalogListDto } from '../dto/paginated-catalog-list.dto';
import { CatalogListFiltersDto } from '../dto/catalog-list-filters.dto';
import { UpdateQuantity } from '../dto/update-quantity.dto';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Catalog)
    private readonly catalogRepository: Repository<Catalog>,
  ) { }

  private sortByUtil(sortBy: string | undefined): [field: string, order: SortType] {
    let field = 'catalog.created_at';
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
        field = 'catalog.created_at';
        order = 'ASC';
        break;
      case 'createdAt-desc':
        field = 'catalog.created_at';
        order = 'DESC';
        break;
      case 'default':
        break;
    }
    return [field, order]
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
    return this.catalogRepository.find({
      where: { createdBy: userId },
    });
  }

  async getAllCatalogItemsForPreview(
    data: CatalogListFiltersDto
  ): Promise<PaginatedCatalogListDto> {
    const {
      page,
      limit,
      search,
      minPrice,
      maxPrice,
      category,
      createdBy,
      isHot,
      sortBy
    } = data;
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
        'catalog.description',
        'catalog.imageUrl',
        'catalog.quantity',
        'catalog.category',
        'catalog.createdBy',
      ])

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

    if (createdBy) {
      qb.andWhere('catalog.createdBy = :createdBy', { createdBy });
    }

    const [field, order] = this.sortByUtil(sortBy);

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
    data: UpdateQuantity
  ): Promise<{ success: true }> {
    const updatePromises = data.items.map(async (item) => {
      const catalogItem = await this.catalogRepository.findOne({
        where: { id: item.itemId },
      });

      if (!catalogItem) {
        throw new Error(`Catalog item with ID ${item.itemId} not found.`);
      }

      catalogItem.quantity = item.quantity;
      await this.catalogRepository.save(catalogItem);
    });

    await Promise.all(updatePromises);

    return { success: true };
  }
}