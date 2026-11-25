import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-items.entity';
import { CartItem } from './entities/cart-item.entity';
import { OrderService } from './order.service';
import { CartService } from './cart.service';
import { CatalogLookupService } from './catalog-lookup.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, CartItem]),
    ClientsModule.registerAsync([
      {
        name: 'CATALOG_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.NATS,
          options: {
            servers: [config.get<string>('NATS_URL') || 'nats://localhost:4222'],
          },
        }),
      },
    ]),
  ],
  providers: [OrderService, CartService, CatalogLookupService],
  exports: [OrderService, CartService],
})
export class OrderModule {}