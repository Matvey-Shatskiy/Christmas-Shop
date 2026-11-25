import React from 'react';
import RequireAuth from './components/auth/RequireAuth';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import Register from './components/auth/Register';
import Login from './components/auth/Login';
import Profile from './components/profile/Profile';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';
import { Box } from '@mui/material';

export default function App() {
  const { pathname } = useLocation();
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'primary.main',
        backgroundImage: isAuthPage ? 'url(/images/bg-forest_1.png)' : 'url(/images/bg-snow.png)',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        pt: 9,
      }}
    >
      <Header />

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<RequireAuth />}>
          <Route path="/main" element={<CatalogPage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/cart" element={<CartPage />} />
        </Route>

        <Route path="/" element={<Navigate to="/main" replace />} />
        <Route path="*" element={<Navigate to="/main" replace />} />
      </Routes>
    </Box>
  );
}