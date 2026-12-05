import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogController } from './catalog.controller';
import { Catalog } from './catalog/catalog.entity';
import { CatalogModule } from './catalog/catalog.module';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), 'microservices/catalog-service/.env') });

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER || 'postgres',
      password: String(process.env.DB_PASSWORD || ''),
      database: process.env.DB_NAME || 'catalog_service',
      entities: [Catalog],    
      synchronize: false,   
    }),
    CatalogModule,
  ],
  controllers: [CatalogController],
  providers: [],
})
export class AppModule {}