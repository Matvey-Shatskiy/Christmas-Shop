import { Typography } from '@mui/material'
import { IUser } from '../../api/dtos/user.dto';

interface SellerLabelProps {
    user: IUser;
    createdBy: string;
}

export default function SellerLabel({ user, createdBy }: SellerLabelProps) {
    return (
        <Typography
            variant='body2'
            sx={{ fontWeight: 500, color: 'text.primary' }}
        >
            {createdBy === localStorage.getItem('userId') ? 'You' : `${user?.name || 'Unknown'}`}
        </Typography>
    )
}