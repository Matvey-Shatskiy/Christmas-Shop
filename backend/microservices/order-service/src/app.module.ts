import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { OrderController } from './order.controller';
import { Order } from './order/entities/order.entity';
import { OrderItem } from './order/entities/order-items.entity';
import { CartItem } from './order/entities/cart-item.entity';
import { OrderModule } from './order/order.module';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), 'microservices/order-service/.env') });

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'microservices/order-service/.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [Order, OrderItem, CartItem],
      synchronize: true,   
    }),
    OrderModule,
  ],
  controllers: [OrderController],
})
export class AppModule {}