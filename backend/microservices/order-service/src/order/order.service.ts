import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { CartItem } from './entities/cart-item.entity';
import { CreateOrderCommand } from './dto/create-order-command.dto';
import { CatalogLookupService } from './catalog-lookup.service';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_QUANTITY = 2147483647;

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        private readonly dataSource: DataSource,
        private readonly catalogLookup: CatalogLookupService,
    ) { }

    async createOrder(orderData: CreateOrderCommand): Promise<Order> {
        this.validateOrder(orderData);
        const productIds = orderData.items.map((item) => item.item_id);
        const productsById = await this.catalogLookup.requireByIds(productIds);
        const updatedQuantities = await this.catalogLookup.updateQuantities([
            { item_id: productIds[0], quantity: productsById.get(productIds[0].toLowerCase()).quantity - orderData.items[0].quantity }
        ]);
        const order = this.orderRepository.create({
            user_id: orderData.user_id,
            items: orderData.items.map((item) => {
                const product = productsById.get(item.item_id.toLowerCase());
                return {
                    item_id: product.id,
                    title: product.title,
                    price: Number(product.cost),
                    quantity: item.quantity,
                    image_url: product.imageUrl || null,
                };
            }),
        });

        return this.dataSource.transaction(async (manager) => {
            const savedOrder = await manager.getRepository(Order).save(order);
            await manager.delete(CartItem, { user_id: orderData.user_id });
            return savedOrder;
        });
    }

    async getAllOrdersByUserId(id: string): Promise<Order[] | null> {
        const orders = await this.orderRepository.find({
            where: { user_id: id },
            order: {
                created_at: 'DESC'
            },
            relations: {
                items: true
            }
        });
        console.log('Retrieved orders:', orders);
        return orders.map((order, index) => {
            return { ...order, orderIndex: orders.length - index }
        })
    }

    private validateOrder(orderData: CreateOrderCommand): void {
        if (
            !orderData ||
            typeof orderData.user_id !== 'string' ||
            !UUID_PATTERN.test(orderData.user_id) ||
            !Array.isArray(orderData.items) ||
            orderData.items.some(
                (item) =>
                    !item ||
                    typeof item.item_id !== 'string' ||
                    !UUID_PATTERN.test(item.item_id) ||
                    !Number.isInteger(item.quantity) ||
                    item.quantity < 1 ||
                    item.quantity > MAX_QUANTITY,
            )
        ) {
            throw new RpcException({
                statusCode: 400,
                message: 'Order items must include a product ID and positive 32-bit integer quantity.',
            });
        }
    }
}