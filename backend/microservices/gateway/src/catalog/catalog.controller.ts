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
  UploadedFile,
  UseInterceptors,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { join } from 'path';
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

const imageExtensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/heif': '.heif',
};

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

  @Post('verify')
  async verifyAdminPassword(
    @Body() body: { password?: string },
  ): Promise<{ valid: boolean }> {
    const valid = await firstValueFrom(
      this.catalogClient.send<boolean, { password?: string }>(
        'catalog.verify_admin_password',
        { password: body?.password },
      ),
    );

    return { valid };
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
        quantity: { type: 'integer', example: 30 },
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

  @Get('user/:id')
  @ApiOperation({ summary: 'Get catalog items created by a specific user' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async getItemsByUserId(@Param('id') userId: string) {
    console.log('Fetching catalog items for userId:', userId);
    return await firstValueFrom(
      this.catalogClient.send('catalog.get_catalog_items_by_user_id', { userId }),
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
        quantity: { type: 'integer', example: 25 },
      },
    },
  })
  async updateItemById(@Param('id') id: string, @Body() updateData: any) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.update_catalog_item_by_id', { id, updateData }),
    )
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a catalog item by ID' })
  @ApiParam({ name: 'id', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async deleteItemById(@Param('id') id: string) {
    return await firstValueFrom(
      this.catalogClient.send('catalog.delete_catalog_item_by_id', { id }),
    );
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          const directory = join(process.cwd(), 'uploads', 'catalog');
          mkdirSync(directory, { recursive: true });
          callback(null, directory);
        },
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${imageExtensions[file.mimetype]}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        if (!imageExtensions[file.mimetype]) {
          return callback(
            new BadRequestException('Only JPEG, PNG, WebP and HEIF images are allowed'),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadCatalogImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const publicApiUrl = (
      process.env.PUBLIC_API_URL || 'http://localhost:3000'
    ).replace(/\/$/, '');

    return {
      imageUrl: `${publicApiUrl}/uploads/catalog/${file.filename}`,
    };
  }
}
