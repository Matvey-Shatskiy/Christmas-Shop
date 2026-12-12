import React, { useState } from 'react';
import {
    Box,
    Card,
    CardActionArea,
    CardActions,
    CardContent,
    CardMedia,
    Typography,
} from '@mui/material';
import Button from '../ui/Button';
import QuantitySelector from '../ui/QuantitySelector';
import { CatalogItemDto } from '../../api/dtos/catalog.dto';
import LeftInStockLabel from '../ui/LeftInStockLabel';
import SellerLabel from './SellerLabel';
import CategoryChips from '../ui/CategoryChips';
import { useGetUserByIdQuery } from '../../api/user.api';

export interface CatalogItemProps {
    item: CatalogItemDto;
    isInCart: boolean;
    quantity: number;
    updateQuantity: (productId: string, quantity: number) => void;
    onAddToCart: (item: CatalogItemDto, quantity: number) => void;
    onOpen: (item: CatalogItemDto) => void;
}

export default function CatalogItem({
    item,
    isInCart,
    quantity,
    updateQuantity,
    onAddToCart,
    onOpen,
}: CatalogItemProps) {
    const imageUrl = item.imageUrl || '/images/gift-for-work.png';

    const { data: user } = useGetUserByIdQuery(item.createdBy);

    return (
        <Card sx={{ width: 310, display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
            <CardActionArea
                onClick={() => onOpen(item)}
                sx={{ flex: 1, display: 'flex', alignItems: 'stretch', flexDirection: 'column' }}
                aria-label={`Open ${item.title}`}
            >
                <Box sx={{ position: 'absolute', top: 8, left: 8, zIndex: 5 }}>
                    <CategoryChips label={item.category} />
                </Box>
                <CardMedia
                    component="img"
                    image={imageUrl}
                    alt={item.title}
                    sx={{ height: 160, objectFit: 'cover', bgcolor: 'white' }}
                />

                <CardContent sx={{ width: '100%', flex: 1, pb: 1 }}>
                    <Typography
                        variant="subtitle1"
                        noWrap
                        sx={{ color: 'text.primary', fontWeight: 700 }}
                    >
                        {item.title}
                    </Typography>
                </CardContent>
            </CardActionArea>

            <CardActions
                sx={{
                    px: 2,
                    pb: 2,
                    pt: 0,
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexDirection: 'column',
                }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <SellerLabel user={user} createdBy={item.createdBy} />
                    <LeftInStockLabel count={item.quantity} />
                </Box>
                <Box
                    sx={{
                        mt: '8px !important',
                        ml: '0px !important',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'flex-end',
                        gap: 0.5
                    }}>
                    <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, color: 'text.primary' }}
                    >
                        {Number(item.cost).toFixed(2)} $
                    </Typography>

                    {isInCart ? (
                        <QuantitySelector
                            value={quantity}
                            min={0}
                            max={item.quantity}
                            onChange={(nextQuantity) => {
                                if (nextQuantity === 0) {
                                    updateQuantity(item.id, 0);
                                }
                                else {
                                    updateQuantity(item.id, nextQuantity);
                                }
                            }}
                        />
                    ) : (
                        <Button
                            type="button"
                            disabled={item.quantity === 0}
                            onClick={() => {
                                if (!isInCart) {
                                    onAddToCart(item, 1);
                                }
                            }}
                            fullWidth={false}
                            sx={{ px: 2, py: 1, fontSize: 14 }}
                        >
                            Add to Cart

                        </Button>)}
                </Box>
            </CardActions>
        </Card>
    );
}