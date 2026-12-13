import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Box,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import { useGetUserByIdQuery, useLogoutUserMutation } from '../api/user.api';
import { useGetAllOrdersByUserIdQuery } from '../api/order.api';
import { CatalogItemDto, IOrder } from '../api/dtos';
import UserProfile from '../components/profile/UserProfile';
import OrderHistoryCard from '../components/profile/OrderHistoryCard';
import LoadNewItemsButton from '../components/profile/LoadNewItemButton';
import { useGetAllItemsQuery } from '../api/catalog.api';
import AddUpdateItemsModal from '../components/profile/AddUpdateItemModal';
import ProfileTabs from '../components/profile/ProfileTabs';
import UserCatalogItem from '../components/profile/UserCatalogItem';
import { UpdateCatalogItemDto } from '../api/dtos';
import CatalogFilter, { CatalogFilterValues } from '../components/catalog/CatalogFilter';
import '../index.css';
import CatalogLoadButton from '../components/catalog/CatalogLoadButton';
import ToTopButton from '../components/ui/ToTopButton';

type TabType = 'history' | 'items';

export default function ProfilePage() {
  const PAGE_SIZE = 30;
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') || '';
  const [tab, setTab] = useState<TabType>('history');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loadedItems, setLoadedItems] = useState<CatalogItemDto[]>([]);
  const [currentItem, setCurrentItem] = useState<UpdateCatalogItemDto>({
    id: '',
    title: '',
    description: '',
    cost: 0,
    quantity: 0,
    imageUrl: '',
    category: '',
  });

  const [filters, setFilters] = useState<CatalogFilterValues>({
    isHot: false,
    search: '',
    minPrice: 0,
    maxPrice: 2000,
    sortBy: 'default',
    category: [],
  });

  const {
    currentData: pageData,
    isLoading,
    isError,
  } = useGetAllItemsQuery({
    page,
    limit: PAGE_SIZE,
    isHot: filters.isHot || false,
    search: filters.search || '',
    minPrice: filters.minPrice || 0,
    maxPrice: filters.maxPrice || 2000,
    sortBy: filters.sortBy || 'default',
    category: filters.category.length > 0 ? filters.category : undefined,
  });

  const { data: user, isLoading: isUserLoading } = useGetUserByIdQuery(userId, {
    skip: !userId,
  });
  console.log('User data profile:', user);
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

  useEffect(() => {
    if (!pageData) return;

    setLoadedItems((currentItems) => {
      if (page === 1) {
        return pageData.items;
      }

      const existingIds = new Set(currentItems.map((item) => item.id));
      const newItems = pageData.items.filter(
        (item) => !existingIds.has(item.id),
      );

      return [...currentItems, ...newItems];
    });
  }, [pageData, page]);

  useEffect(() => {
    setPage(1);
  }, [filters]);

  return (
    <Box sx={{
      minHeight: 'calc(100vh - 90px)',
      p: { xs: 2, md: 4 }
    }} >
      <Box sx={{
        maxWidth: 1370,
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
            isLoggingOut={isLoggingOut}
          />
          {user?.status === 'seller' && tab === 'items' ? (<>
            <LoadNewItemsButton
              onClick={() => setIsModalOpen(true)}
            />
            <CatalogFilter
              value={filters}
              margin='32px 32px 32px 0px'
              width='320px'
              onChange={setFilters}
            />
          </>) : (
            null
          )}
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
            {isLoading ? (
              <CircularProgress />
            ) : isError ? (
              <Typography color="error">Could not load your items.</Typography>
            ) : loadedItems.length === 0 ? (
              <Typography color="text.secondary">You have not added any items yet.</Typography>
            ) : (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {loadedItems.map((item) => (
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
                <CatalogLoadButton
                  style='profilePage'
                  isLoading={isLoading}
                  isError={isError}
                  pageData={pageData}
                  currentPage={page}
                  onClick={setPage}
                />
              </Box>
            )}
          </>)
          }
          <ToTopButton />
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