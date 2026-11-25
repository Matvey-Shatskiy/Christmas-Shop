import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Inject,
  Req,
  UseGuards,
  UnauthorizedException,
  ForbiddenException,
  Patch,
  Delete,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../../../../libs/common/jwt/guards/jwt-auth.guard';

interface AuthenticatedRequest {
  user?: { id?: string };
}

@ApiTags('Orders')
@Controller()
export class OrdersController {
  constructor(
    @Inject('ORDER_SERVICE') private readonly orderClient: ClientProxy,
  ) {}

  @Post('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an order' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['items'],
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            required: ['item_id', 'quantity'],
            properties: {
              item_id: { type: 'string', format: 'uuid' },
              quantity: { type: 'integer', example: 2 },
            },
          },
        },
      },
    },
  })
  async createOrder(
    @Body() createOrderDto: CreateOrderDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const userId = this.getAuthenticatedUserId(request);
    return await firstValueFrom(
      this.orderClient.send('order.create', {
        ...createOrderDto,
        user_id: userId,
      }),
    );
  }

  @Get('orders/:userId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all orders for a user' })
  @ApiParam({ name: 'userId', required: true, type: String, example: '00000000-0000-0000-0000-000000000001' })
  async getAllOrdersByUserId(
    @Param('userId') userId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    const authenticatedUserId = this.getAuthenticatedUserId(request);
    if (userId !== authenticatedUserId) {
      throw new ForbiddenException('You can only access your own orders.');
    }

    return await firstValueFrom(
      this.orderClient.send('order.get_all_orders_by_user_id', { id: userId }),
    );
  }

  @Get('cart')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the authenticated user cart with current catalog details' })
  async getCart(@Req() request: AuthenticatedRequest) {
    return await firstValueFrom(
      this.orderClient.send('cart.get', {
        user_id: this.getAuthenticatedUserId(request),
      }),
    );
  }

  @Post('cart/items')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add or set a product in the authenticated user cart' })
  async addCartItem(
    @Body() body: { productId: string; quantity: number },
    @Req() request: AuthenticatedRequest,
  ) {
    return await firstValueFrom(
      this.orderClient.send('cart.add_item', {
        user_id: this.getAuthenticatedUserId(request),
        product_id: body?.productId,
        quantity: body?.quantity,
      }),
    );
  }

  @Patch('cart/items/:productId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a product quantity in the authenticated user cart' })
  async updateCartItem(
    @Param('productId') productId: string,
    @Body() body: { quantity: number },
    @Req() request: AuthenticatedRequest,
  ) {
    return await firstValueFrom(
      this.orderClient.send('cart.update_item', {
        user_id: this.getAuthenticatedUserId(request),
        product_id: productId,
        quantity: body?.quantity,
      }),
    );
  }

  @Delete('cart/items/:productId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove a product from the authenticated user cart' })
  async removeCartItem(
    @Param('productId') productId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return await firstValueFrom(
      this.orderClient.send('cart.remove_item', {
        user_id: this.getAuthenticatedUserId(request),
        product_id: productId,
      }),
    );
  }

  @Delete('cart')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Clear the authenticated user cart' })
  async clearCart(@Req() request: AuthenticatedRequest) {
    return await firstValueFrom(
      this.orderClient.send('cart.clear', {
        user_id: this.getAuthenticatedUserId(request),
      }),
    );
  }

  private getAuthenticatedUserId(request: AuthenticatedRequest): string {
    if (!request.user?.id) {
      throw new UnauthorizedException('The verified token does not contain a user ID.');
    }
    return request.user.id;
  }
}