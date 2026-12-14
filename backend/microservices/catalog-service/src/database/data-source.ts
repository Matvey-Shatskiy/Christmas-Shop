import { DataSource } from 'typeorm';
import { Catalog } from '../catalog/catalog.entity';

export const connectionSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '5482',
  database: process.env.DB_NAME || 'catalog_service',
  entities: [Catalog],
  migrations: ['microservices/catalog-service/src/database/migrations/*.ts'],
});
