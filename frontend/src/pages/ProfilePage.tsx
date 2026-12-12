import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  Box,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useGetUserByIdQuery, useLogoutUserMutation } from '../api/user.api';
import { useGetAllOrdersByUserIdQuery } from '../api/order.api';
import { IOrder } from '../api/dtos';
import UserProfile from '../components/profile/UserProfile';
import OrderHistoryCard from '../components/profile/OrderHistoryCard';
import LoadNewItemsCheck from '../components/profile/LoadNewItemCheck';
import { useVerifyAdminPasswordMutation } from '../api/catalog.api';
import AddUpdateItemsModal from '../components/profile/AddUpdateItemModal';
import ProfileTabs from '../components/profile/ProfileTabs';
import { useGetAllItemsByUserIdQuery } from "../api/catalog.api";
import UserCatalogItem from '../components/profile/UserCatalogItem';
import { UpdateCatalogItemDto } from '../api/dtos';
import '../index.css';

type TabType = 'history' | 'items';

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
  const [password, setPassword] = useState('');
  const [verifyAdminPassword] = useVerifyAdminPasswordMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<UpdateCatalogItemDto>({
    id: '',
    title: '',
    description: '',
    cost: 0,
    quantity: 0,
    imageUrl: '',
    category: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [tab, setTab] = useState<TabType>('history');
  const {
    data: catalogItems = [],
    isLoading: isCatalogItemsLoading,
    isError: isCatalogItemsError,
  } = useGetAllItemsByUserIdQuery(userId, {
    skip: !userId || tab !== 'items',
  });
  const handleVerifyAdminPassword = async () => {
    try {
      const isValid = await verifyAdminPassword(password).unwrap();
      if (isValid) {
        setIsModalOpen(true);
      } else {
        setPasswordError('Please enter the correct admin password.');
      }
    } catch {
      setPasswordError('Could not verify the password.');
    }
  };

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
    }} >
      <Box sx={{
        maxWidth: 1050,
        mx: 'auto',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 4,
        flexDirection: { xs: 'column', md: 'row' }
      }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: { xs: '100%', md: 320 },
          }}
        >
          <UserProfile
            user={user}
            isUserLoading={isUserLoading}
            handleLogout={handleLogout}
            isLoggingOut={isLoggingOut} />

          <LoadNewItemsCheck
            password={password}
            onPasswordChange={setPassword}
            onVerifyPassword={handleVerifyAdminPassword}
            passwordError={passwordError}
          />
        </Box>

        <Paper
          component="section"
          elevation={3}
          sx={{ flex: 1, minWidth: 0, width: '100%', px: 3.5, pb: 3.5, pt: 2.5, borderRadius: '20px' }}
        >
          {user?.status === 'seller' ? (<>
            <ProfileTabs
              onChange={(newTab) => {
                setTab(newTab)
                console.log('Selected tab:', newTab)
              }}
            />
            <Divider sx={{ mt: '4px', mb: 2 }} />
          </>) :
            (
              null
            )
          }
          {tab === 'history' ? (<>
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
            )
            }
          </>) : (<>
            <Typography component="h2" variant="h5" sx={{ fontWeight: 700, mb: 2.5 }}>Your Catalog Items</Typography>
            {isCatalogItemsLoading ? (
              <CircularProgress />
            ) : isCatalogItemsError ? (
              <Typography color="error">Could not load your items.</Typography>
            ) : catalogItems.length === 0 ? (
              <Typography color="text.secondary">You have not added any items yet.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {catalogItems.map((item) => (
                  <UserCatalogItem
                    key={item.id}
                    item={item}
                    onOpen={() => {
                      setCurrentItem(item);
                      setIsModalOpen(true);
                      console.log('Opening modal for item:', item);
                    }}
                  />)
                )
                }
              </Box>
            )}
          </>)
          }
        </Paper>
      </Box>
      <AddUpdateItemsModal
        isOpen={isModalOpen}
        currentItem={currentItem}
        onClose={() => setIsModalOpen(false)}
      />
    </Box >
  );
}