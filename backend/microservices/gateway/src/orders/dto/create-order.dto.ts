export class CreateOrderItemDto {
  item_id: string;
  quantity: number;
}

export class CreateOrderDto {
  user_id: string;
  items: CreateOrderItemDto[];
}
