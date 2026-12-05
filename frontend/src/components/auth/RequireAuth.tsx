import { useEffect, useState } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated' | 'error';

export default function RequireAuth() {
    const location = useLocation();
    const [status, setStatus] = useState<AuthStatus>('checking');

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            setStatus('unauthenticated');
            return;
        }

        const controller = new AbortController();

        async function verifyToken() {
            try {
                const response = await fetch('http://localhost:3000/users/verify', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('userId');
                    setStatus('unauthenticated');
                    return;
                }

                if (!response.ok) {
                    setStatus('error');
                    return;
                }

                setStatus('authenticated');
            } catch {
                if (!controller.signal.aborted) {
                    setStatus('error');
                }
            }
        }

        void verifyToken();

        return () => controller.abort();
    }, []);

    if (status === 'checking') {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (status === 'unauthenticated') {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    if (status === 'error') {
        return <Alert severity="error">Unable to verify your session.</Alert>;
    }

    return <Outlet />;
}