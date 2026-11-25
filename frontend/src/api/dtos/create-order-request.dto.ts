import { CreateOrderItemDto } from './order.dto';

export interface CreateOrderRequestDto {
  items: CreateOrderItemDto[];
}
