import { Avatar, Typography, Box } from '@mui/material'
import { IUser } from '../../api/dtos/user.dto';

interface SellerLabelProps {
    user: IUser | undefined;
    createdBy: string;
}

export default function SellerLabel({ user, createdBy }: SellerLabelProps) {
    if (!user) return null;

    return (
        <Box
            sx={{ display: 'flex', alignItems: 'center' }}
        >
            <Avatar
                src={user.avatarUrl || '/images/default-avatar.png'}
                alt={user.name || 'Seller Avatar'}
                sx={{ width: 24, height: 24, mr: 1 }}
            />
            <Typography
                variant='body2'
                sx={{ fontWeight: 500, color: 'text.primary' }}
            >
                {createdBy === localStorage.getItem('userId') ? 'You' : `${user?.name || 'Unknown'}`}
            </Typography>
        </Box>
    )
}