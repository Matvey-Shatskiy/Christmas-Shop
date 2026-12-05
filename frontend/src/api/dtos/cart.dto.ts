export interface CartProductDto {
  id: string;
  title: string;
  cost: number;
  imageUrl: string | null;
  leftInStock: number;
}

export interface CartItemDto {
  productId: string;
  quantity: number;
  product: CartProductDto | null;
}

export interface AddCartItemDto {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemDto {
  productId: string;
  quantity: number;
}
