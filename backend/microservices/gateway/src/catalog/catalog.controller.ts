import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CatalogItemsByIdsDto } from './dto/catalog-items-by-ids.dto';

function parseOptionalNumber(
  value: string | undefined,
  name: string,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    throw new BadRequestException(`${name} must be a number`);
  }

  return parsedValue;
}

@ApiTags('Catalog')
@Controller('catalog')
export class CatalogController {
  constructor(
    @Inject('CATALOG_SERVICE') private readonly catalogClient: ClientProxy,
  ) { }

  @Get()
  @ApiOperation({ summary: 'Get catalog items for previews' })
  async getAllCatalogItemsForPreview(
    @Query('page') page = '1',
    @Query('limit') limit = '30',
    @Query('search') search?: string,
    @Query('isHot') isHot?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sortBy') sortBy?: string,
    @Query('category') category?: string | string[],
  ) {
    return firstValueFrom(
      this.catalogClient.send('catalog.get_all_catalog_items_for_preview', {
        page: Number(page),
        limit: Number(limit),
        search: search?.trim() || undefined,
        isHot: isHot.trim(),
        minPrice: parseOptionalNumber(minPrice, 'minPrice'),
        maxPrice: parseOptionalNumber(maxPrice, 'maxPrice'),
        sortBy,
        category: category?.length ? category : undefined,
      }),
    );
  }

  @Get('preview/:id')
  @ApiOperation({ summary: 'Get a catalog item preview by ID' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async getCatalogItemForPreviewById(@Param('id') id: string) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.get_catalog_item_for_preview_by_id', { id }),
    );
  }

  @Post('by-ids')
  @ApiOperation({ summary: 'Get full catalog items by IDs' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['ids'],
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string', format: 'uuid' },
          example: ['00000000-0000-0000-0000-000000000001'],
        },
      },
    },
  })
  async getCatalogItemsByIds(@Body() dto: CatalogItemsByIdsDto) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.get_catalog_items_by_ids', {
        ids: dto.ids ?? [],
      }),
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create a catalog item' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'cost', 'description', 'leftInStock'],
      properties: {
        title: { type: 'string', example: 'Glass Christmas Ball' },
        cost: { type: 'number', example: 24.99 },
        description: { type: 'string', example: 'Handcrafted holiday decoration' },
        imageUrl: { type: 'string', example: '/images/product.png' },
        leftInStock: { type: 'integer', example: 30 },
      },
    },
  })
  async createItem(@Body() createItemDto: any) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.create_item', createItemDto),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a full catalog item by ID' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async getItemById(@Param('id') id: string) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.get_specific_catalog_item_by_id', { id }),
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a catalog item by ID' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string', example: 'Updated Christmas Gift' },
        cost: { type: 'number', example: 29.99 },
        description: { type: 'string', example: 'Updated holiday decoration' },
        imageUrl: { type: 'string', example: '/images/gift.png' },
        leftInStock: { type: 'integer', example: 25 },
      },
    },
  })
  async updateItemById(@Param('id') id: string, @Body() updateData: any) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.update_catalog_item_by_id', { id, updateData }),
    )
  }
}
