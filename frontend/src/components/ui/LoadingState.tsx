import React from 'react';
import {
    Box,
    CircularProgress,
    Typography,
} from '@mui/material';

export interface LoadingStateProps {
    text: string;
}

export default function LoadingState({ text }: LoadingStateProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1
            }}>
            <CircularProgress size={20} />
            <Typography
                color="text.secondary">
                {text || 'Loading...'}
            </Typography>
        </Box>
    );
}


