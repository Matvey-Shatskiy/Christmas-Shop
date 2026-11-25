export interface CreateOrderCommand {
  user_id: string;
  items: Array<{
    item_id: string;
    quantity: number;
  }>;
}
