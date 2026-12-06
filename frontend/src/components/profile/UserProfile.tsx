import React from 'react';
import {
    Avatar,
    Box,
    CircularProgress,
    Paper,
    Typography,
} from '@mui/material';
import Button from '../ui/Button';
import '../../index.css';
import { IUser } from '@/api/dtos/user.dto';

interface UserProfileProps {
    user: IUser | undefined;
    isUserLoading: boolean;
    handleLogout: () => void | Promise<void>;
    isLoggingOut: boolean;
}

export default function UserProfile({
    user,
    isUserLoading,
    handleLogout,
    isLoggingOut
}: UserProfileProps) {
    return (
        <Paper
            component="aside"
            elevation={3}
            sx={{
                width: { xs: '100%', md: 320 },
                flexShrink: 0,
                p: 3.5,
                borderRadius: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
            }}
        >
            <Avatar
                src="/images/avatar-placeholder.png"
                alt={user?.name || 'Guest User'}
                sx={{ width: 112, height: 112, bgcolor: 'primary.main' }}
            />

            {isUserLoading ? (
                <Box sx={{ direction: "row", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={18} />
                    <Typography>Loading profile...</Typography>
                </Box>
            ) : (
                <Box sx={{ width: "100%", textAlign: "center", gap: 0.75 }}>
                    <Typography
                        variant="h6"
                        sx={{ fontWeight: 700 }}>
                        {user?.name || 'Guest User'}
                    </Typography>
                    <Typography
                        color="text.secondary"
                        sx={{
                            wordBreak: 'break-word'
                        }}>
                        {user?.email || 'no-email@example.com'}
                    </Typography>
                </Box>
            )}

            <Button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="ui-btn"
            >
                {isLoggingOut ? 'Logging out...' : 'Log Out'}
            </Button>
        </Paper>
    );
}