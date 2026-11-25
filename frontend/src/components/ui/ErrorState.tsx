import React from 'react';
import {
    Box,
    Typography,
} from '@mui/material';

export interface ErrorStateProps {
    text: string;
}

export default function ErrorState({ text }: ErrorStateProps) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography color="text.error">{text || 'An error occurred'}</Typography>
        </Box>
    );
}


