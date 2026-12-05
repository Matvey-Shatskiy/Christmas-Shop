import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

export interface CatalogProduct {
  id: string;
  title: string;
  cost: number | string;
  imageUrl?: string | null;
  leftInStock: number;
}

@Injectable()
export class CatalogLookupService {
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

    if (!Array.isArray(products)) {
      throw new RpcException({
        statusCode: 502,
        message: 'Catalog service returned an invalid product list.',
      });
    }

    return products;
  }

  async requireByIds(ids: string[]): Promise<Map<string, CatalogProduct>> {
    const normalizedIds = ids.map((id) => id.toLowerCase());
    const products = await this.findByIds(normalizedIds);
    const productsById = new Map(
      products.map((product) => [product.id.toLowerCase(), product]),
    );

    if (normalizedIds.some((id) => !productsById.has(id))) {
      throw new RpcException({
        statusCode: 404,
        message: 'One or more catalog items were not found.',
      });
    }

    return productsById;
  }

  async updateQuantities(
    items: Array<{ item_id: string; quantity: number }>,
  ): Promise<void> {
    await firstValueFrom(
      this.catalogClient.send('catalog.update_quantity_by_id', { items }),
    );
  }
}
