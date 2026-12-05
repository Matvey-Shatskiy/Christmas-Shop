import React from 'react';
import { Box, Typography } from '@mui/material';

export interface CategoryChipsProps {
    label: string;
    isSelected?: boolean;
    onClick?: () => void;
}

const getColorByCategory = (category: string): string => {
    switch (category) {
        case 'Office Supplies':
            return '#1976d2';
        case 'Home & Kitchen':
            return '#4caf50';
        case 'Electronics':
            return '#ff9800';
        case 'Sports & Outdoors':
            return '#954fffff';
        case 'Books & Study Materials':
            return '#8a4800ff';
        default:
            return '#9e9e9e';
    }
}

export default function CategoryChips({ label, isSelected = false, onClick }: CategoryChipsProps) {
    const color = getColorByCategory(label);
    if (isSelected) {
        return (
        <Box 
            onClick={onClick}
            sx={{
                cursor: 'pointer',
                height: 24,
                width: 'fit-content',
                backgroundColor: color,
                borderRadius: 2,
                border: `1px solid ${color}`,
                color: 'white',
                px: 1.5,
                whiteSpace: 'nowrap',
            }}
        >
            <Typography variant="body2" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }} >
                {label}
            </Typography>
        </Box>
    );
}
    return (
        <Box
            onClick={onClick}
            sx={{
                cursor: 'pointer',
                height: 24,
                width: 'fit-content',
                backgroundColor: 'white',
                borderRadius: 2,
                border: `1px solid ${color}`,
                color: color,
                px: 1.5,
            }}
        >
            <Typography variant="body2" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                {label}
            </Typography>
        </Box>
    );
}