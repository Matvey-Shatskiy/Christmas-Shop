import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order/order.service';
import { CreateOrderCommand } from './order/dto/create-order-command.dto';
import { CartService } from './order/cart.service';

@Controller()
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly cartService: CartService,
  ) {}

  @MessagePattern('order.create')
  async handleCreateOrder(@Payload() data: CreateOrderCommand) {
    return this.orderService.createOrder(data);
  }

  @MessagePattern('order.get_all_orders_by_user_id')
  async handleGetOrderByUser(@Payload() data: { id: string }) {
    return this.orderService.getAllOrdersByUserId(data.id);
  }

  @MessagePattern('cart.get')
  async handleGetCart(@Payload() data: { user_id: string }) {
    return this.cartService.getCart(data.user_id);
  }

  @MessagePattern('cart.add_item')
  async handleAddCartItem(
    @Payload() data: { user_id: string; product_id: string; quantity: number },
  ) {
    return this.cartService.addItem(
      data.user_id,
      data.product_id,
      data.quantity,
    );
  }

  @MessagePattern('cart.update_item')
  async handleUpdateCartItem(
    @Payload() data: { user_id: string; product_id: string; quantity: number },
  ) {
    return this.cartService.updateItem(
      data.user_id,
      data.product_id,
      data.quantity,
    );
  }

  @MessagePattern('cart.remove_item')
  async handleRemoveCartItem(
    @Payload() data: { user_id: string; product_id: string },
  ) {
    return this.cartService.removeItem(data.user_id, data.product_id);
  }

  @MessagePattern('cart.clear')
  async handleClearCart(@Payload() data: { user_id: string }) {
    return this.cartService.clearCart(data.user_id);
  }
}