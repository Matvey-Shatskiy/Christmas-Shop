import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CatalogService } from './catalog/catalog.service';
import { Catalog } from './catalog/catalog.entity';

@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) { }
  @MessagePattern('catalog.get_all_catalog_items_for_preview')
  async handleGetAllCatalogItemsForPreview() {
    return this.catalogService.getAllCatalogItemsForPreview();
  }

  @MessagePattern('catalog.get_catalog_item_for_preview_by_id')
  async handleGetCatalogItemForPreviewById(@Payload() data: { id: string }) {
    return this.catalogService.getCatalogItemForPreviewById(data.id);
  }

  @MessagePattern('catalog.create_item')
  async handleCreateCatalogItem(@Payload() data: Partial<Catalog>) {
    return this.catalogService.createCatalogItem(data);
  }

  @MessagePattern('catalog.get_specific_catalog_item_by_id')
  async handleGetSpecificCatalogItemById(@Payload() data: { id: string }) {
    return this.catalogService.getSpecificCatalogItemById(data.id);
  }

  @MessagePattern('catalog.get_catalog_items_by_ids')
  async handleGetCatalogItemsByIds(@Payload() data: { ids: string[] }) {
    return this.catalogService.getCatalogItemsByIds(data.ids ?? []);
  }

  @MessagePattern('catalog.update_catalog_item_by_id')
  async handleUpdateCatalogItemById(@Payload() data: { id: string; updateData: Partial<Catalog> }) {
    return this.catalogService.updateCatalogItemById(data.id, data.updateData);
  }
}