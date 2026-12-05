import React from 'react';
import {
    Box,
    Typography,
} from '@mui/material';

export default function EmptyStateCatalogPage() {
    return (
        <Box sx={{
            color: 'text.disabled',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1
        }}>
            <Typography
                sx={{
                    fontFamily: 'Montserrat',
                    fontWeight: 600,
                    fontSize: '24px',
                }}
            >{'No items found'}</Typography>
        </Box >
    );
}


