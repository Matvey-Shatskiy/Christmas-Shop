import { useState } from 'react';
import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import Toggle from '../ui/Toggle';

type UserStatus = 'customer' | 'seller';

interface UserStatusSelectorProps {
    value: UserStatus;
    onChange: (status: UserStatus) => void;
}

const options: { key: UserStatus; title: string }[] = [
    { key: 'customer', title: 'Customer' },
    { key: 'seller', title: 'Seller' },
];

export default function UserStatusSelector({ value, onChange }: UserStatusSelectorProps) {
    const [status, setStatus] = useState<UserStatus>(value);

    const handleChange = (newStatus: UserStatus | null) => {
        if (newStatus !== null) {
            setStatus(newStatus);
            onChange(newStatus);
        }
    };

    return (
        <Box
            sx={{
                width: "100%",
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                border: status === 'seller' ? 0 : '1px solid #ccc',
                borderRadius: '14px',
                backgroundColor: status === 'seller' ? '#ff4646' : '#ffffff',
                color: status === 'seller' ? '#ffffff' : '#000000',
                transition: 'background-color 0.3s, color 0.3s',
                p: 1,
                height: '140px',
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    height: 41,
                    borderRadius: '20px',
                    backgroundColor: 'white',
                    border: '2px solid white',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Toggle options={options} onChange={handleChange} />
            </Box>
            <Box sx={{
                height: '80px',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                <Typography variant="body2" sx={{ p: 1, textAlign: 'center' }}>
                    {status === 'customer' ? 'As a customer, you can browse and purchase items.' : 'As a seller, you can sell your own items, and, of course, purchase items from other sellers.'}
                </Typography>
            </Box>
        </Box>
    );
}