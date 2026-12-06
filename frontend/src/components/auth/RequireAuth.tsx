import { useEffect } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useVerifyUserQuery } from '../../api/user.api';

function isUnauthorizedError(error: unknown): boolean {
    return (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        error.status === 401
    );
}

export default function RequireAuth() {
    const location = useLocation();
    const token = localStorage.getItem('token');

    const { isLoading, isError, error } = useVerifyUserQuery(undefined, {
        skip: !token,
    });

    const unauthorized = isError && isUnauthorizedError(error);

    useEffect(() => {
        if (unauthorized) {
            localStorage.removeItem('token');
            localStorage.removeItem('userId');
        }
    }, [unauthorized]);

    if (!token || unauthorized) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (isError) {
        return <Alert severity="error">Unable to verify your session.</Alert>;
    }

    return <Outlet />;
}