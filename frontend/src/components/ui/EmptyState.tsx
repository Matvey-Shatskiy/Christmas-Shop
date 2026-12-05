import React from 'react';
import {
    Box,
    Typography,
} from '@mui/material';

export interface EmptyStateProps {
    text: string;
}

export default function EmptyState({ text }: EmptyStateProps) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography color="text.secondary">{text || 'No items found'}</Typography>
        </Box>
    );
}


