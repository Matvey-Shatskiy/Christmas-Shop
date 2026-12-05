import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { CatalogLookupService } from './catalog-lookup.service';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_QUANTITY = 2147483647;

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    private readonly catalogLookup: CatalogLookupService,
  ) {}

  async getCart(userId: string) {
    this.validateUuid(userId, 'user ID');
    const items = await this.cartRepository.find({
      where: { user_id: userId },
      order: { id: 'ASC' },
    });
    const productsById = await this.catalogLookup.findByIds(
      items.map((item) => item.product_id),
    );
    const productMap = new Map(productsById.map((product) => [product.id, product]));

    return items.map((item) => {
      const product = productMap.get(item.product_id);
      return {
        productId: item.product_id,
        quantity: item.quantity,
        product: product
          ? {
              id: product.id,
              title: product.title,
              cost: Number(product.cost),
              imageUrl: product.imageUrl ?? null,
              leftInStock: product.leftInStock ?? null,
            }
          : null,
      };
    });
  }

  async addItem(userId: string, productId: string, quantity: number) {
    this.validateItem(userId, productId, quantity);
    await this.catalogLookup.requireByIds([productId]);
    await this.cartRepository.upsert(
      { user_id: userId, product_id: productId, quantity },
      ['user_id', 'product_id'],
    );
    return this.getCart(userId);
  }

  async updateItem(userId: string, productId: string, quantity: number) {
    this.validateItem(userId, productId, quantity);
    await this.catalogLookup.requireByIds([productId]);
    const result = await this.cartRepository.update(
      { user_id: userId, product_id: productId },
      { quantity },
    );
    if (!result.affected) {
      throw new RpcException({
        statusCode: 404,
        message: 'The cart item was not found.',
      });
    }
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    this.validateUuid(userId, 'user ID');
    this.validateUuid(productId, 'product ID');
    await this.cartRepository.delete({ user_id: userId, product_id: productId });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    this.validateUuid(userId, 'user ID');
    await this.cartRepository.delete({ user_id: userId });
    return [];
  }

  private validateItem(userId: string, productId: string, quantity: number): void {
    this.validateUuid(userId, 'user ID');
    this.validateUuid(productId, 'product ID');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new RpcException({
        statusCode: 400,
        message: 'Quantity must be a positive 32-bit integer.',
      });
    }
  }

  private validateUuid(value: string, label: string): void {
    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
      throw new RpcException({
        statusCode: 400,
        message: `A valid ${label} is required.`,
      });
    }
  }
}
