import { useState } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    Divider,
    IconButton,
    Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CloseIcon from '@mui/icons-material/Close';
import { useGetFullItemByIdQuery } from '../../api/catalog.api';
import { PreviewCatalogItem } from '../../api/dtos';
import Button from '../ui/Button';
import QuantitySelector from '../ui/QuantitySelector';
import LeftInStockLabel from '../ui/LeftInStockLabel';

type CatalogItemModalProps = {
    item: PreviewCatalogItem | null;
    isOpen: boolean;
    onClose: () => void;
    isInCart: (id: string) => boolean;
    isMutating: boolean;
    quantity: number;
    updateQuantity: (productId: string, quantity: number) => void;
    onAddToCart: (item: PreviewCatalogItem, quantity: number) => void;
};

export default function CatalogItemModal(props: CatalogItemModalProps) {
    const { item, isOpen, onClose, isInCart, quantity, updateQuantity, onAddToCart } = props;
    const { data: fullItem } = useGetFullItemByIdQuery(item?.id || '', { skip: !item });
    const navigate = useNavigate();

    if (!item) {
        return null;
    }

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            {fullItem && (
                <DialogContent sx={{ position: 'relative', p: 3 }}>
                    <IconButton
                        aria-label="Close"
                        onClick={onClose}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }}></CloseIcon>
                    </IconButton>

                    <Box
                        component="img"
                        src={fullItem.imageUrl || '/images/gift-for-work.png'}
                        alt={fullItem.title}
                        sx={{
                            width: '100%',
                            height: 320,
                            objectFit: 'cover',
                            borderRadius: '16px',
                            bgcolor: 'white',
                        }}
                    />

                    <Typography variant="h5" sx={{ mt: 2, fontWeight: 700 }}>
                        {fullItem.title}
                    </Typography>

                    <Divider />

                    <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                        {fullItem?.description || 'No description available for this item.'}
                    </Typography>

                    <Typography
                        variant="h6"
                        color="primary"
                        sx={{ mt: 1, fontWeight: 700 }}
                    >
                        {Number(fullItem.cost).toFixed(2)} $
                    </Typography>
                    <LeftInStockLabel count={fullItem.leftInStock} />
                    {isInCart(fullItem.id) ? (
                        <Box sx={{ mt: 2, display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                            <QuantitySelector
                                value={quantity}
                                min={0}
                                max={fullItem.leftInStock}
                                width={'100%'}
                                onChange={(nextQuantity) => {
                                    updateQuantity(fullItem.id, nextQuantity);
                                }}
                            />
                            <Button
                                type="button"
                                onClick={() => {
                                    navigate('/cart');
                                }}
                                sx={{ px: 2, py: 1, fontSize: 14 }}
                            >
                                Go to Cart
                            </Button>
                        </Box>
                    ) : (
                        <Button
                            type="button"
                            disabled={fullItem.leftInStock === 0}
                            onClick={() => {
                                console.log('Adding item to cart:', fullItem);
                                onAddToCart(fullItem, 1);
                            }}
                            fullWidth
                            sx={{ px: 2, py: 1, mt: 2, fontSize: 14 }}
                        >
                            Add to Cart

                        </Button>)}



                </DialogContent>
            )}
        </Dialog>
    )
}