export interface CreateOrder {
  userId: string;
  items: Array<{
    itemId: string;
    quantity: number;
  }>;
}
