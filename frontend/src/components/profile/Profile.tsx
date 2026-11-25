import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useGetUserByIdQuery, useLogoutUserMutation } from '../../api/user.api';
import { useGetAllOrdersByUserIdQuery } from '../../api/order.api';
import { IOrder } from '../../api/dtos';
import Button from '../ui/Button';
import '../../index.css';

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
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{user?.name || 'Guest User'}</Typography>
              <Typography color="text.secondary" sx={{ wordBreak: 'break-word' }}>{user?.email || 'no-email@example.com'}</Typography>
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
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {orders.map((order) => (
                <Paper key={order.id} variant="outlined" sx={{ p: 2.25, borderRadius: '16px', bgcolor: 'white' }}>
                  <Box sx={{ direction: "row", justifyContent: "space-between", gap: 1.5, fontWeight: 600 }}>
                    <Typography sx={{ fontWeight: 600 }}>Order #{order.orderIndex}</Typography>
                    <Typography color="text.secondary">{new Date(order.created_at).toLocaleDateString()}</Typography>
                  </Box>

                  <Divider sx={{ my: 1.25 }} />
                  <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, gap: 0.75 }}>
                    {order.items.map((item) => (
                      <Box component="li" key={item.item_id} sx={{ direction: "row", justifyContent: "space-between", gap: 1.5 }}>
                        <Typography>{item.title}</Typography>
                        <Typography>
                          {item.quantity} × {item.price} $
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Divider sx={{ my: 1.25 }} />
                  <Box sx={{ direction: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography sx={{ fontWeight: 700 }}>Total:</Typography>
                    <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>{getOrderTotal(order)} $</Typography>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}