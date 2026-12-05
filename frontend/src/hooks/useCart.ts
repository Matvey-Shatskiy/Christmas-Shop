import { useState } from 'react';
import {
  useAddCartItemMutation,
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from '../api/cart.api';

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: { message?: unknown } }).data;
    if (typeof data?.message === 'string') {
      return data.message;
    }
    if (Array.isArray(data?.message)) {
      return data.message.join(', ');
    }
  }
  return 'Unable to update your cart. Please try again.';
}

export function useCart(userId: string | null) {
  const [mutationError, setMutationError] = useState('');
  const hasToken = Boolean(localStorage.getItem('token'));
  const {
    data: items = [],
    isLoading,
    isError,
    isSuccess,
    refetch,
  } = useGetCartQuery(userId || '', {
    skip: !userId || !hasToken,
    refetchOnMountOrArgChange: true,
  });
  const [addCartItem, addCartItemState] = useAddCartItemMutation();
  const [updateCartItem, updateCartItemState] = useUpdateCartItemMutation();
  const [removeCartItem, removeCartItemState] = useRemoveCartItemMutation();
  const [clearCartMutation, clearCartState] = useClearCartMutation();

  const runMutation = async (operation: () => Promise<unknown>) => {
    setMutationError('');
    try {
      await operation();
      return true;
    } catch (error) {
      setMutationError(getErrorMessage(error));
      return false;
    }
  };

  const addItem = (productId: string, quantity: number) =>
    runMutation(() => addCartItem({ productId, quantity }).unwrap());

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity == 0) {
      runMutation(() => removeCartItem(productId).unwrap());
    }
    else {
      runMutation(() => updateCartItem({ productId, quantity }).unwrap());
    }
  }

  const removeItem = (productId: string) =>
    runMutation(() => removeCartItem(productId).unwrap());

  const clearCart = () => runMutation(() => clearCartMutation().unwrap());

  const isInCart = (productId: string) =>
    items.some((item) => item.productId === productId);

  return {
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    isInCart,
    isLoading,
    isError,
    isSuccess,
    isMutating:
      addCartItemState.isLoading ||
      updateCartItemState.isLoading ||
      removeCartItemState.isLoading ||
      clearCartState.isLoading,
    mutationError,
    refetch,
  };
}
