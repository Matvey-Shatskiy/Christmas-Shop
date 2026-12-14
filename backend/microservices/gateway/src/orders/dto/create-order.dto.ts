export class CreateOrderItemDto {
  itemId: string;
  quantity: number;
}

export class CreateOrderDto {
  userId: string;
  items: CreateOrderItemDto[];
}
