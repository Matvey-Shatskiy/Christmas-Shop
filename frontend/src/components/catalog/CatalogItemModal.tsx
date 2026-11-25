import { useState } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    Divider,
    IconButton,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useGetFullItemByIdQuery } from '../../api/catalog.api';
import { PreviewCatalogItem } from '../../api/dtos';
import Button from '../ui/Button';
import QuantitySelector from '../ui/QuantitySelector';

type CatalogItemModalProps = {
    item: PreviewCatalogItem | null;
    isOpen: boolean;
    onClose: () => void;
    addItem: (id: string, quantity: number) => void;
    isInCart: (id: string) => boolean;
    isMutating: boolean;
    quantity: number;
    setQuantity: (quantity: number) => void;
};

export default function CatalogItemModal(props: CatalogItemModalProps) {
    const { item, isOpen, onClose, addItem, isInCart, isMutating, quantity, setQuantity } = props;
    const { data: fullItem } = useGetFullItemByIdQuery(item?.id || '', { skip: !item });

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
                        sx={{ mt: 1, mb: 2, fontWeight: 700 }}
                    >
                        {Number(fullItem.cost).toFixed(2)} $
                    </Typography>

                    <QuantitySelector value={quantity} onChange={setQuantity} />

                    <Button
                        fullWidth
                        disabled={isInCart(fullItem.id) || isMutating}
                        onClick={() => addItem(fullItem.id, quantity)}
                    >
                        {isInCart(fullItem.id) ? 'In Cart' : 'Add to Cart'}
                    </Button>
                </DialogContent>
            )}
        </Dialog>
    )
}