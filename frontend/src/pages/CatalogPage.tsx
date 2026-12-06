import { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';
import { useGetAllItemsQuery } from '../api/catalog.api';
import { CatalogItemDto } from '../api/dtos';
import { useCart } from '../hooks/useCart';
import CatalogItem from '../components/catalog/CatalogItem';
import CatalogItemModal from '../components/catalog/CatalogItemModal';
import CatalogFilter, { CatalogFilterValues } from '../components/catalog/CatalogFilter';
import EmptyStateCatalogPage from '../components/catalog/EmptyStateCatalogPage';
import CatalogToTopButton from '../components/catalog/CatalogToTopButton';
import CatalogLoadButton from '../components/catalog/CatalogLoadButton';

export default function CatalogPage() {
  const PAGE_SIZE = 30;
  const token = localStorage.getItem('token');
  const userId = token ? localStorage.getItem('userId') : null;
  const [filters, setFilters] = useState<CatalogFilterValues>({
    isHot: false,
    search: '',
    minPrice: 0,
    maxPrice: 2000,
    sortBy: 'default',
    category: [],
  });
  const [page, setPage] = useState(1);
  const [loadedItems, setLoadedItems] = useState<CatalogItemDto[]>([]);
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
  const [selectedItem, setSelectedItem] = useState<CatalogItemDto | null>(null);

  const {
    items: cartItems,
    addItem,
    updateQuantity,
    isInCart,
    isMutating,
    mutationError,
  } = useCart(userId);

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

  const selectedCartLine = selectedItem
    ? cartItems.find((line) => line.productId === selectedItem.id)
    : undefined;

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          minHeight: 'calc(100vh - 90px)',
        }}
      >
        <CircularProgress color="inherit" />
        <Typography sx={{ color: 'white', fontWeight: 600 }}>
          Loading catalog...
        </Typography>
      </Box>
    );
  }

  if (isError) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 90px)',
        }}
      >
        <Typography sx={{ color: 'white', fontWeight: 600 }}>
          Unable to load catalog.
        </Typography>
      </Box>
    );
  }

  const closeModal = () => {
    setSelectedItem(null);
  };

  const isEmpty = loadedItems.length === 0 && !isLoading && !isError;

  return (
    <>
      {mutationError && (
        <Alert severity="error" sx={{ maxWidth: 1100, mx: 'auto', mt: 2 }}>
          {mutationError}
        </Alert>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
        <CatalogFilter
          value={filters}
          onChange={setFilters}
        />
        <Box sx={{ maxWidth: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              maxWidth: window.innerWidth - 310,
              px: { xs: 2, sm: 3 },
              py: 4,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, 310px)',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 3,
            }}
          >
            {isEmpty ? (
              <Box
                sx={{
                  minHeight: 'calc(100vh/2)',
                  minWidth: '100vh',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <EmptyStateCatalogPage />
              </Box>
            ) : (
              loadedItems.map((item) => {
                const cartLine = cartItems.find(
                  (line) => line.productId === item.id,
                );

                return (
                  <CatalogItem
                    key={item.id}
                    item={item}
                    isInCart={Boolean(cartLine)}
                    quantity={cartLine?.quantity ?? 0}
                    updateQuantity={updateQuantity}
                    onAddToCart={(product, quantity) =>
                      addItem(product.id, quantity)
                    }
                    onOpen={setSelectedItem}
                  />
                );
              }))}
          </Box>
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {isEmpty ? null : (
              <CatalogLoadButton
                isLoading={isLoading}
                isError={isError}
                pageData={pageData}
                currentPage={page}
                onClick={setPage}
              />
            )
            }
          </Box>
        </Box>

        {isEmpty ? null : (
          <CatalogToTopButton />
        )}

        <CatalogItemModal
          item={selectedItem}
          isOpen={!!selectedItem}
          onClose={closeModal}
          isInCart={isInCart}
          updateQuantity={updateQuantity}
          onAddToCart={(product, quantity) => addItem(product.id, quantity)}
          quantity={selectedCartLine?.quantity ?? 0}
          isMutating={isMutating}
        />
      </Box >
    </>
  );
}