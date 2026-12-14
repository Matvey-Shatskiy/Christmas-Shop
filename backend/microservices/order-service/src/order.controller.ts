import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order/order.service';
import { CreateOrder } from './order/dto/create-order.dto';
import { CartService } from './order/cart.service';
import { AddUpdateItemDto } from './order/dto/add-update-item.dto';

@Controller()
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly cartService: CartService,
  ) { }

  @MessagePattern('order.create')
  async handleCreateOrder(@Payload() data: CreateOrder) {
    return this.orderService.createOrder(data);
  }

  @MessagePattern('order.get_all_orders_by_user_id')
  async handleGetOrderByUser(@Payload() data: { id: string }) {
    return this.orderService.getAllOrdersByUserId(data.id);
  }

  @MessagePattern('cart.get')
  async handleGetCart(@Payload() data: { userId: string }) {
    return this.cartService.getCart(data.userId);
  }

  @MessagePattern('cart.add_item')
  async handleAddCartItem(
    @Payload() data: AddUpdateItemDto,
  ) {
    return this.cartService.addItem(data);
  }

  @MessagePattern('cart.update_item')
  async handleUpdateCartItem(
      @Payload() data: AddUpdateItemDto,
    ) {
    return this.cartService.updateItem(data);
  }

  @MessagePattern('cart.remove_item')
  async handleRemoveCartItem(
    @Payload() data: { userId: string; productId: string },
  ) {
    return this.cartService.removeItem(data.userId, data.productId);
  }

  @MessagePattern('cart.clear')
  async handleClearCart(@Payload() data: { userId: string }) {
    return this.cartService.clearCart(data.userId);
  }
}