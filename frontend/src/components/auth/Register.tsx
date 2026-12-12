import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Link, Paper, Typography } from '@mui/material';
import { useRegisterUserMutation } from '../../api/user.api';
import Input from '../ui/Input';
import Button from '../ui/Button';
import UserStatusSelector from './UserStatusSelector';
import '../../index.css';

function getErrorMessage(error: any): string {
  const message = error?.data?.message;
  if (Array.isArray(message)) {
    return message.join(', ');
  }
  if (typeof message === 'string') {
    return message;
  }
  if (typeof error?.error === 'string') {
    return error.error;
  }
  return 'Some problems occurred. Please, check input information or try again.';
}

type UserStatus = 'customer' | 'seller';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<UserStatus>('customer');
  const [errorMessage, setErrorMessage] = useState('');

  const [registerUser, { isLoading }] = useRegisterUserMutation();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      await registerUser({ name, email, password, status }).unwrap();
      navigate('/login');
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
          }}
        >
          Register
        </Typography>

        <Input
          label="Name"
          id="reg-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Enter your name"
        />

        <Input
          label="Email"
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="example@mail.com"
        />

        <Input
          label="Password"
          id="reg-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          placeholder="Minimum 6 characters"
        />

        <UserStatusSelector
          value={status}
          onChange={(newStatus) => setStatus(newStatus)}
        />

        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating account...' : 'Sign Up'}
        </Button>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 0.75
          }}
        >
          Already have an account?
          <Link
            sx={{
              fontWeight: 600
            }}
            component={RouterLink}
            to="/login"
            underline="hover"
            color="primary"
          >
            Sign In
          </Link>
        </Box>
      </Paper>
    </Box>
  );
}