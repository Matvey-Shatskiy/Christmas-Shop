import React, { useState } from 'react';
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
import UpdateUserProfileModal from './UpdateUserProfileMoodal';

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
    const [isEditOpen, setIsEditOpen] = useState(false);
    console.log('User data in UserProfile:', user);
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
            {isUserLoading ? (
                <Box sx={{ direction: "row", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={18} />
                    <Typography>Loading profile...</Typography>
                </Box>
            ) : (
                <Box sx={{ width: '100%', textAlign: 'center' }}>
                    <Avatar
                        src={user?.avatarUrl ?? undefined}
                        alt={user?.name || 'User avatar'}
                        sx={{ width: 88, height: 88, mx: 'auto', mb: 1.5, fontSize: 36 }}
                    >
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {user?.name || 'Guest User'}
                    </Typography>
                    <Typography color="text.secondary" sx={{ wordBreak: 'break-word' }}>
                        {user?.email || 'no-email@example.com'}
                    </Typography>
                </Box>
            )}

            <Button
                type="button"
                variant="outlined"
                onClick={() => setIsEditOpen(true)}
                disabled={!user || isUserLoading}
            >
                Edit Profile
            </Button>

            <Button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="ui-btn"
            >
                {isLoggingOut ? 'Logging out...' : 'Log Out'}
            </Button>

            <UpdateUserProfileModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                user={user}
            />
        </Paper>
    );
}