import React, { useState } from 'react';
import {
    Card,
    CardActionArea,
    CardActions,
    CardContent,
    CardMedia,
    Typography,
} from '@mui/material';
import Button from '../ui/Button';
import QuantitySelector from '../ui/QuantitySelector';
import { PreviewCatalogItem } from '../../api/dtos/catalog.dto';

export interface CatalogItemProps {
    item: PreviewCatalogItem;
    isInCart: boolean;
    onAddToCart: (item: PreviewCatalogItem, quantity: number) => void;
    onOpen: (item: PreviewCatalogItem) => void;
}

export default function CatalogItem({
    item,
    isInCart,
    onAddToCart,
    onOpen,
}: CatalogItemProps) {
    const [quantity, setQuantity] = useState(1);
    const imageUrl = item.imageUrl || '/images/gift-for-work.png';

    return (
        <Card sx={{ width: 310, display: 'flex', flexDirection: 'column', bgcolor: 'white' }}>
            <CardActionArea
                onClick={() => onOpen(item)}
                sx={{ flex: 1, display: 'flex', alignItems: 'stretch', flexDirection: 'column' }}
                aria-label={`Open ${item.title}`}
            >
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

            <CardActions sx={{ px: 2, pb: 2, pt: 0, justifyContent: 'space-between' }}>
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: 'text.primary' }}
                >
                    {Number(item.cost).toFixed(2)} $
                </Typography>

                <QuantitySelector
                    value={quantity}
                    onChange={setQuantity}
                    disabled={isInCart}
                />

                <Button
                    type="button"
                    onClick={() => {
                        if (!isInCart) {
                            onAddToCart(item, quantity);
                        }
                    }}
                    disabled={isInCart}
                    fullWidth={false}
                    sx={{ px: 2, py: 1, fontSize: 14 }}
                    aria-label={
                        isInCart
                            ? `${item.title} is already in cart`
                            : `Add ${item.title} to cart`
                    }
                >
                    {isInCart ? 'In Cart' : 'Add to Cart'}
                </Button>
            </CardActions>
        </Card>
    );
}