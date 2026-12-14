import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Catalog } from './catalog.entity';
import { CatalogService } from './catalog.service';

@Module({
  imports: [TypeOrmModule.forFeature([Catalog])],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
