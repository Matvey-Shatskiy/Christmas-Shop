export interface CreateOrderItemDto {
  item_id: string;
  quantity: number;
}

export interface CreateOrderDto {
  user_id: string;
  items: CreateOrderItemDto[];
}

export interface IOrder {
  id: string;
  user_id: string;
  items: OrderItemDto[];
  created_at: Date;
  orderIndex: number;
}

export interface OrderItemDto {
  id: string;
  item_id: string;
  title: string;
  price: number; 
  quantity: number;
  order_id: string;
} 