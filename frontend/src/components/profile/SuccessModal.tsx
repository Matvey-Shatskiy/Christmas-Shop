import { useState } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    Typography,
} from '@mui/material';

type SuccessModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function SuccessModal({
    isOpen,
    onClose
}: SuccessModalProps) {

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogContent sx={{ position: 'relative', p: 3 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 3
                    }}>
                    <Typography
                        variant="body1"
                        sx={{ mb: 2 }}>
                        The item has been created successfully!
                    </Typography>
                </Box>
            </DialogContent>
        </Dialog>
    );
}
