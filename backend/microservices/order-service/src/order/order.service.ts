import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CartItem } from './entities/cart-item.entity';
import { CreateOrder } from './dto/create-order.dto';
import { CatalogService } from './catalog.service';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        private readonly dataSource: DataSource,
        private readonly catalogService: CatalogService,
    ) { }

    async createOrder(orderData: CreateOrder): Promise<Order> {
        const productIds = orderData.items.map((item) => item.itemId);
        const productsById = await this.catalogService.findByIds(productIds);
        const productMap = new Map(productsById.map((product) => [product.id, product]));

        const order = this.orderRepository.create({
            userId: orderData.userId,
            items: orderData.items.map((item) => {
                const product = productMap.get(item.itemId);
                return {
                    itemId: product.id,
                    title: product.title,
                    price: Number(product.cost),
                    quantity: item.quantity,
                    imageUrl: product.imageUrl || null,
                };
            }),
        });

        return this.dataSource.transaction(async (manager) => {
            const savedOrder = await manager.getRepository(Order).save(order);
            await manager.delete(CartItem, { userId: orderData.userId });
            return savedOrder;
        });
    }

    async getAllOrdersByUserId(id: string): Promise<Order[] | null> {
        const orders = await this.orderRepository.find({
            where: { userId: id },
            order: {
                createdAt: 'DESC'
            },
            relations: {
                items: true
            }
        });
        return orders.map((order, index) => {
            return { ...order, orderIndex: orders.length - index }
        })
    }
}