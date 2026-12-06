import { Box, Typography } from '@mui/material';

export interface LabelProps {
    count: number;
}

export default function LeftInStockLabel({ count }: LabelProps) {
    if (count <= 10 && count > 0) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center'
                }}>
                <Box
                    sx={{
                        width: '20px',
                        height: '20px',
                    }}
                >
                    <img src="/images/fire.svg" style={{
                        width: '100%',
                        height: '100%'
                    }} />
                </Box>
                <Typography
                    variant="body2"
                    color="primary" sx={{
                        fontWeight: 700
                    }}>
                    Left in stock - {count}
                </Typography>
            </Box>
        );
    }
    else if (count == 0) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                }}>
                <Typography
                    variant="body2"
                    color="text.secondary">
                    Out of stock
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1
            }}>
            <Typography
                variant="body2"
                color="text.secondary">
                Left in stock - {count}
            </Typography>
        </Box>
    );
}