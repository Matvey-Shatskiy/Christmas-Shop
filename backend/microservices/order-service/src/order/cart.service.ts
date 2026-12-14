import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { CatalogService } from './catalog.service';
import { AddUpdateItemDto } from './dto/add-update-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepository: Repository<CartItem>,
    private readonly catalogService: CatalogService,
  ) {}

  async getCart(userId: string) {
    const items = await this.cartRepository.find({
      where: { userId: userId },
      order: { id: 'ASC' },
    });
    const productsById = await this.catalogService.findByIds(
      items.map((item) => item.productId),
    );
    const productMap = new Map(productsById.map((product) => [product.id, product]));

    return items.map((item) => {
      const product = productMap.get(item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        product: product
          ? {
              id: product.id,
              title: product.title,
              cost: Number(product.cost),
              imageUrl: product.imageUrl ?? null,
              quantity: product.quantity ?? null,
            }
          : null,
      };
    });
  }

  async addItem(data: AddUpdateItemDto) {
    const { userId, productId, quantity } = data;
    await this.cartRepository.upsert(
      { userId: userId, productId: productId, quantity },
      ['userId', 'productId'],
    );
    return this.getCart(userId);
  }

  async updateItem(data: AddUpdateItemDto) {
    const { userId, productId, quantity } = data;
    const result = await this.cartRepository.update(
      { userId: userId, productId: productId },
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
    await this.cartRepository.delete({ userId: userId, productId: productId });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.cartRepository.delete({ userId: userId });
    return [];
  }
}
