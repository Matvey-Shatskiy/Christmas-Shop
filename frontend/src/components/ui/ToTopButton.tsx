import { Button } from '@mui/material';

export default function ToTopButton() {
    return (
        <Button
            variant="contained"
            sx={{
                color: '#ff4646',
                border: '1px solid #ff4646',
                backgroundColor: '#ffffff',
                '&:hover': {
                    backgroundColor: '#f0f0f0',
                },
                borderRadius: 2,
                padding: '10px 20px',
                position: 'fixed',
                bottom: 10,
                right: 10,
                zIndex: 6,
            }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
            To top
        </Button>
    )
}