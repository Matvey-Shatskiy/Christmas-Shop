export interface CreateOrderItemDto {
  itemId: string;
  quantity: number;
}

export interface CreateOrderDto {
  userId: string;
  items: CreateOrderItemDto[];
}

export interface IOrder {
  id: string;
  userId: string;
  items: OrderItemDto[];
  createdAt: Date;
  orderIndex: number;
}

export interface OrderItemDto {
  id: string;
  itemId: string;
  title: string;
  price: number; 
  quantity: number;
  orderId: string;
} 