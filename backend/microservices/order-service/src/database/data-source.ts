import { DataSource } from 'typeorm';
import { Order } from '../order/entities/order.entity';
import * as dotenv from 'dotenv';

dotenv.config();

export const connectionSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [Order],
  migrations: ['src/database/migrations/*.ts'],
});
