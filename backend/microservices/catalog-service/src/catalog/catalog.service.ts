import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Catalog } from './catalog.entity';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Catalog)
    private readonly catalogRepository: Repository<Catalog>,
  ) { }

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
      });
  }

  async getAllCatalogItemsForPreview(): Promise<Catalog[] | null> {
    return this.catalogRepository.find({
      select: {
        id: true,
        title: true,
        cost: true,
        imageUrl: true,
      },
    });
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
}