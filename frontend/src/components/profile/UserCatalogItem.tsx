import React, { useState } from 'react';
import {
    Box,
    CardMedia,
    Typography,
} from '@mui/material';
import { UpdateCatalogItemDto } from '../../api/dtos/catalog.dto';
import LeftInStockLabel from '../ui/LeftInStockLabel';
import CategoryChips from '../ui/CategoryChips';
import SellerItemButtons from './SellerItemButtons';
import { useDeleteItemByIdMutation } from '../../api/catalog.api';

export interface UserCatalogItemProps {
    item: UpdateCatalogItemDto;
    onOpen: () => void;
}
export default function UserCatalogItem({
    item,
    onOpen,
}: UserCatalogItemProps) {
    const imageUrl = item.imageUrl || '/images/gift-for-work.png';
    console.log('UserCatalogItem item category:', item.category);
    const [deleteItem] = useDeleteItemByIdMutation();

    const handleOnUpdate = () => {
        onOpen();
    }

    const handleOnDelete = () => {
        deleteItem(item.id);
    };

    return (
        <Box
            sx={{
                position: 'relative',
                width: 310,
                borderRadius: 2,
                border: '1px solid #ccc',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'white'
            }}>
            <Box
                sx={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'stretch',
                    flexDirection: 'column'
                }}
                aria-label={`Open ${item.title}`}
            >
                <Box sx={{ position: 'absolute', top: 8, left: 8, zIndex: 5 }}>
                    <CategoryChips label={item.category} />
                </Box>
                <CardMedia
                    component="img"
                    image={imageUrl}
                    alt={item.title}
                    sx={{
                        borderRadius: '28px 28px 0 0',
                        height: 160,
                        objectFit: 'cover',
                        bgcolor: 'white',
                        mb: 1
                    }}
                />
                <Box
                    sx={{
                        width: '100%',
                        flex: 1,
                        px: 2,
                        pb: 1
                    }}>
                    <Typography
                        variant="subtitle1"
                        noWrap
                        sx={{ color: 'text.primary', fontWeight: 700 }}
                    >
                        {item.title}
                    </Typography>
                </Box>
            </Box>

            <Box
                sx={{
                    width: '100%',
                    px: 2,
                    pb: 2,
                    pt: 0,
                    justifyContent: 'space-between'
                }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.5
                    }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.5
                        }}>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, color: 'text.primary' }}
                        >
                            {Number(item.cost).toFixed(2)} $
                        </Typography>
                        <LeftInStockLabel count={item.quantity} />
                    </Box>
                    <SellerItemButtons onUpdateClick={handleOnUpdate} onDeleteClick={handleOnDelete} />
                </Box>
            </Box>
        </Box>
    );
}