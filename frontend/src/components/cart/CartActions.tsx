import React from 'react';
import {
    Box,
    Button,
    Typography,
} from '@mui/material';
import { CartItemDto } from '@/api/dtos/cart.dto';

export interface CartActionsProps {
    total: number;
    clearCart: () => void;
    handleCheckout: () => void;
    isLoading: boolean;
    isCartLoading: boolean;
    isCartError: boolean;
    cartItems: CartItemDto[];
    isMutating: boolean;
}

export default function CartActions({
    total,
    clearCart,
    handleCheckout,
    isLoading,
    isCartLoading,
    isCartError,
    cartItems,
    isMutating }: CartActionsProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 2
            }}>
            <Typography
                variant="h6"
                sx={{ fontWeight: 700 }}>
                Total: {total.toFixed(2)} $
            </Typography>

            {!!total && (
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 1
                    }}>
                    <Button
                        variant="outlined"
                        fullWidth={false}
                        disabled={isMutating}
                        onClick={() => clearCart()}
                    >
                        Clear Cart
                    </Button>
                    <Button
                        variant="contained"
                        fullWidth={false}
                        disabled={
                            isLoading ||
                            isCartLoading ||
                            isCartError ||
                            cartItems.length === 0 ||
                            isMutating
                        }
                        onClick={handleCheckout}
                        sx={{ px: 4 }}
                    >
                        {isLoading ? 'Creating order...' : 'Place Order'}
                    </Button>
                </Box>
            )}
        </Box>
    );
}


