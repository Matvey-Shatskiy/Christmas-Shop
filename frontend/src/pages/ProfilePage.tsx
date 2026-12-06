import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import { useGetUserByIdQuery, useLogoutUserMutation } from '../api/user.api';
import { useGetAllOrdersByUserIdQuery } from '../api/order.api';
import { IOrder } from '../api/dtos';
import '../index.css';
import UserProfile from '../components/profile/UserProfile';
import OrderHistoryCard from '../components/profile/OrderHistoryCard';

export default function Profile() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') || '';
  const { data: user, isLoading: isUserLoading } = useGetUserByIdQuery(userId, {
    skip: !userId,
  });

  const { data: orders = [], isLoading: isOrdersLoading } = useGetAllOrdersByUserIdQuery(userId, {
    skip: !userId,
  });

  const [logoutUser, { isLoading: isLoggingOut }] = useLogoutUserMutation();

  const handleLogout = async () => {
    try {
      if (userId) {
        await logoutUser(userId).unwrap();
      }
    } finally {
      localStorage.removeItem('token');

      localStorage.removeItem('userId');
      navigate('/login');
    }
  };

  const getOrderTotal = (order: IOrder) => {
    return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 90px)',
      p: { xs: 2, md: 4 }
    }}>
      <Box sx={{
        maxWidth: 1200,
        mx: 'auto',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 4,
        flexDirection: { xs: 'column', md: 'row' }
      }}>
        <UserProfile
          user={user}
          isUserLoading={isUserLoading}
          handleLogout={handleLogout}
          isLoggingOut={isLoggingOut} />

        <Paper
          component="section"
          elevation={3}
          sx={{ flex: 1, minWidth: 0, width: '100%', p: 3.5, borderRadius: '20px' }}
        >
          <Typography component="h2" variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Order History</Typography>

          {isOrdersLoading ? (
            <Box sx={{ direction: "row", alignItems: "center", gap: 1 }}>
              <CircularProgress size={18} />
              <Typography>Loading orders...</Typography>
            </Box>
          ) : orders.length === 0 ? (
            <Typography color="text.secondary">No orders yet.</Typography>
          ) : (
            <OrderHistoryCard
              orders={orders}
              item={orders[0]?.items[0]} 
              getOrderTotal={getOrderTotal} />
          )}
        </Paper>
      </Box>
    </Box >
  );
}