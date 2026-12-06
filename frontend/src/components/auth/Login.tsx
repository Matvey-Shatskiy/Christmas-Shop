import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Link, Paper, Typography } from '@mui/material';
import { useLoginUserMutation } from '../../api/user.api';
import GetErrorMessage from '../../utils/ErrorMessageUtil';
import Input from '../ui/Input';
import Button from '../ui/Button';
import '../../index.css';

function getErrorMessage(error: any): string {
    return GetErrorMessage({ error });
}

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const [loginUser, { isLoading }] = useLoginUserMutation();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');

        try {
            await loginUser({ email, password }).unwrap();
            navigate('/main');
        } catch (err: any) {
            setErrorMessage(getErrorMessage(err));
        }
    };

    return (
        <Box
            sx={{
                minHeight: 'calc(100vh - 90px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2.5
            }}>
            <Paper
                component="form"
                onSubmit={handleSubmit}
                elevation={3}
                sx={{
                    width: '100%',
                    maxWidth: 380,
                    p: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    borderRadius: '20px'
                }}>
                <Typography
                    component="h1"
                    variant="h5"
                    align="center"
                    sx={{
                        fontWeight: 700
                    }}>
                    Login
                </Typography>

                <Input
                    label="Email"
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="example@mail.com"
                />

                <Input
                    label="Password"
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Your password"
                />

                {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

                <Button type="submit">
                    {isLoading ? 'Logging in...' : 'Log In'}
                </Button>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 0.75
                    }}>
                    No account?
                    <Link
                        sx={{
                            fontWeight: 600
                        }}
                        component={RouterLink}
                        to="/register"
                        underline="hover"
                        color="primary"
                    >
                        Sign Up
                    </Link>
                </Box>
            </Paper>
        </Box>
    );
}