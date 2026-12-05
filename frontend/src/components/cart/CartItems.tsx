import React from 'react';
import {
    Box,
    Button,
    Paper,
    Typography,
} from '@mui/material';
import QuantitySelector from '../ui/QuantitySelector';
import { CartItemDto } from '@/api/dtos/cart.dto';
import EmptyState from '../ui/EmptyState';

export interface CartItemsProps {
    items: CartItemDto[];
    updateQuantity: (productId: string, quantity: number) => void;
    removeItem: (productId: string) => void;
    isMutating: boolean;
}

export default function CartItems({ items, updateQuantity, removeItem, isMutating }: CartItemsProps) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {items.length === 0 ?
                <EmptyState text="Your cart is empty." />
                :
                items.map((item) => (
                    <Paper key={item.productId} variant="outlined" sx={{ p: 2, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                minWidth: 0
                            }}>
                            <Box
                                component="img"
                                src={item.product?.imageUrl || '/images/gift-for-work.png'}
                                alt={item.product?.title || 'Unavailable product'}
                                sx={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: '12px',
                                    objectFit: 'cover'
                                }} />
                            <Typography
                                noWrap
                                sx={{ fontWeight: 700 }}>
                                {item.product?.title || 'Product unavailable'}
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 2
                            }}>
                            <QuantitySelector
                                min={0}
                                max={item.product?.leftInStock}
                                width={'114.6px'}
                                value={item.quantity}
                                onChange={(quantity) => updateQuantity(item.productId, quantity)}
                                disabled={!item.product || isMutating}
                            />
                            <Typography sx={{ fontWeight: 700 }}>
                                {item.product
                                    ? `${Number(item.product.cost).toFixed(2)} $ × ${item.quantity}`
                                    : 'Unavailable'}
                            </Typography>
                            <Button
                                variant="outlined"
                                fullWidth={false}
                                disabled={isMutating}
                                onClick={() => removeItem(item.productId)}
                            >
                                Remove
                            </Button>
                        </Box>
                    </Paper>
                ))}
        </Box>
    );
}


