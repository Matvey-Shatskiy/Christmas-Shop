import { Button, Box } from '@mui/material';

interface SellerItemButtonsProps {
    onUpdateClick: () => void;
    onDeleteClick: () => void;
}   

export default function SellerItemButtons({ onUpdateClick, onDeleteClick }: SellerItemButtonsProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
                flexDirection: 'row',
                gap: 1,
                mt: 1,
            }}
        >
            <Button
                type="button"
                onClick={onUpdateClick}
                fullWidth
                sx={{
                    px: 2,
                    py: 1,
                    fontSize: 14,
                    borderRadius: 1,
                    backgroundColor: '#ff4646',
                    color: '#ffffff',
                }}
            >
                Update Item
            </Button>
            <Button
                type="button"
                onClick={onDeleteClick}
                fullWidth
                sx={{
                    px: 2,
                    py: 1,
                    fontSize: 14,
                    borderRadius: 1,
                    border: '1px solid #ff4646',
                    backgroundColor: '#ffffff',
                    color: '#ff4646',
                }}
            >
                Delete Item
            </Button>
        </Box>
    );
}