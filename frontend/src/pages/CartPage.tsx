import {
  Alert,
  Box,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateOrderMutation } from '../api/order.api';
import { useCart } from '../hooks/useCart';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import CartActions from '../components/cart/CartActions';
import CartItems from '../components/cart/CartItems';

export default function CartPage() {
  const token = localStorage.getItem('token');
  const userId = token ? localStorage.getItem('userId') : null;
  const navigate = useNavigate();
  const {
    items: cartItems,
    updateQuantity,
    removeItem,
    clearCart,
    isLoading: isCartLoading,
    isError: isCartError,
    isSuccess: isCartLoaded,
    isMutating,
    mutationError,
  } = useCart(userId);
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const total = cartItems.reduce(
    (sum, item) =>
      item.product ? item.product.cost * item.quantity + sum : sum,
    0,
  );

  const handleCheckout = async () => {
    setMessage('');
    setErrorMessage('');

    if (!userId) {
      navigate('/login');
      return;
    }

    try {
      await createOrder({
        items: cartItems.flatMap((item) =>
          item.product
            ? [{ item_id: item.product.id, quantity: item.quantity }]
            : [],
        ),
      }).unwrap();
      setMessage('Order created successfully.');
      clearCart();
    } catch (error: any) {
      setErrorMessage(error?.data?.message || 'Unable to create order.');
    }
  };

  if (isCartLoading) {
    return <LoadingState text="Loading cart..." />;
  }

  if (mutationError || errorMessage) {
    return <ErrorState text={mutationError || errorMessage} />;
  }

  if (isCartError) {
    return <ErrorState text="Unable to load your cart. Please try again." />;
  }

  return (
    <Box sx={{ mx: 'auto', p: { xs: 2, sm: 4 } }}>
      <Paper elevation={3} sx={{ p: { xs: 2, sm: 3.5 }, borderRadius: '20px' }}>
        <Typography component="h1" variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Cart</Typography>

        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}

        <CartItems
          items={cartItems}
          updateQuantity={updateQuantity}
          removeItem={removeItem}
          isMutating={isMutating}
        />

        <Divider sx={{ my: 3 }} />

        <CartActions
          total={total}
          clearCart={clearCart}
          handleCheckout={handleCheckout}
          isLoading={isLoading}
          isCartLoading={isCartLoading}
          isCartError={isCartError}
          cartItems={cartItems}
          isMutating={isMutating}
        />
      </Paper>
    </Box>
  );
}

