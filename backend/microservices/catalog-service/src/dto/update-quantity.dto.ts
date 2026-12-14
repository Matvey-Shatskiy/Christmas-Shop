export interface UpdateQuantity {
    items: Array<{
        itemId: string;
        quantity: number;
    }>;
}