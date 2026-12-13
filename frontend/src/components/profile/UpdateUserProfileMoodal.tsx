import React, { useState, useEffect } from 'react';
import {
    Avatar,
    Box,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import { IUser } from '../../api/dtos/user.dto';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useUpdateUserProfileMutation } from '../../api/user.api';

interface UpdateUserProfileModalProps {
    isOpen: boolean;
    user: IUser | undefined;
    onClose: () => void;
}

export default function UpdateUserProfileModal({
    isOpen,
    user,
    onClose,
}: UpdateUserProfileModalProps) {
    const [newUser, setNewUser] = useState<IUser | undefined>(user);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>();
    const [errorMessage, setErrorMessage] = useState('');
    const [updateUserProfile, { isLoading: isUpdatingProfile }] = useUpdateUserProfileMutation();

    useEffect(() => {
        if (isOpen && user) {
            setNewUser(user);
        }
    }, [isOpen, user]);

    useEffect(() => {
        if (!avatarFile) {
            setPreviewUrl(undefined);
            return;
        }

        const url = URL.createObjectURL(avatarFile);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [avatarFile]);

    const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heif'];
        if (!allowedTypes.includes(file.type)) {
            setAvatarFile(null);
            setErrorMessage('Choose a JPEG, PNG, WebP, or HEIF image.');
            event.target.value = '';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setAvatarFile(null);
            setErrorMessage('Avatar must be 5 MB or smaller.');
            event.target.value = '';
            return;
        }

        setAvatarFile(file);
        setErrorMessage('');
    };

    const handleSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
        if (!newUser) {
            setErrorMessage('User data is not available.');
            return;
        }
        event.preventDefault();
        setErrorMessage('');

        const formData = new FormData();
        formData.append('name', newUser.name.trim());
        formData.append('email', newUser.email.trim());
        if (avatarFile) {
            formData.append('avatar', avatarFile);
        }

        try {
            await updateUserProfile(formData).unwrap();
            onClose();
        } catch (error) {
            const response = error as { data?: { message?: string | string[] } } | null;
            const message = response?.data?.message;
            setErrorMessage(
                Array.isArray(message)
                    ? message.join(', ')
                    : message || 'Could not update your profile. Please try again.',
            );
        }
    };

    return (
        <Dialog
            open={isOpen}
            onClose={() => {
                if (!isUpdatingProfile) {
                    onClose();
                }
            }}
            maxWidth="sm"
            fullWidth
        >
            <Box component="form" onSubmit={handleSaveProfile}>
                <DialogTitle>Edit Profile</DialogTitle>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        p: 3,
                        alignItems: 'center',
                    }}
                >
                    <Avatar
                        src={previewUrl || user?.avatarUrl || undefined}
                        alt={user?.name ?? 'Avatar preview'}
                        sx={{ width: 150, height: 150 }}
                    />
                    <Button
                        type="button"
                        component="label"
                        variant="outlined"
                        fullWidth={false}
                        disabled={isUpdatingProfile}
                        sx={{ width: 'fit-content' }}
                    >
                        Choose avatar
                        <input
                            hidden
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/heif"
                            onChange={handleAvatarChange}
                        />
                    </Button>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {avatarFile?.name || 'JPEG, PNG, WebP, or HEIF; up to 5 MB'}
                    </Typography>
                </Box>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
                    <Input
                        label="Name"
                        value={newUser?.name || ''}
                        onChange={(event) =>
                            setNewUser((currentUser) =>
                                currentUser
                                    ? { ...currentUser, name: event.target.value }
                                    : currentUser
                            )
                        }
                        required
                        disabled={isUpdatingProfile}
                    />
                    <Input
                        label="Email"
                        type="email"
                        value={newUser?.email || ''}
                        onChange={(event) =>
                            setNewUser((currentUser) =>
                                currentUser
                                    ? { ...currentUser, email: event.target.value }
                                    : currentUser)}
                        required
                        disabled={isUpdatingProfile}
                    />

                    {errorMessage && (
                        <Typography role="alert" color="error">
                            {errorMessage}
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button
                        type="button"
                        variant="text"
                        fullWidth={false}
                        onClick={onClose}
                        disabled={isUpdatingProfile}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" fullWidth={false} disabled={isUpdatingProfile}>
                        {isUpdatingProfile ? 'Saving...' : 'Save changes'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
