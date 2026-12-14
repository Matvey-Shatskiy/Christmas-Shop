import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

export interface CatalogProduct {
  id: string;
  title: string;
  cost: number | string;
  imageUrl?: string | null;
  quantity: number;
}

@Injectable()
export class CatalogService {
  constructor(
    @Inject('CATALOG_SERVICE')
    private readonly catalogClient: ClientProxy,
  ) { }

  async findByIds(ids: string[]): Promise<CatalogProduct[]> {
    if (ids.length === 0) {
      return [];
    }

    const products = await firstValueFrom(
      this.catalogClient.send<CatalogProduct[]>(
        'catalog.get_catalog_items_by_ids',
        { ids },
      ),
    );

    return products;
  }
}
