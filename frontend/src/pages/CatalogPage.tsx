import { useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material';
import { useGetAllItemsForPreviewQuery } from '../api/catalog.api';
import { PreviewCatalogItem } from '../api/dtos';
import { useCart } from '../hooks/useCart';
import CatalogItem from '../components/catalog/CatalogItem';
import CatalogItemModal from '../components/catalog/CatalogItemModal';

export default function CatalogPage() {
  const { data: items = [], isLoading, isError } = useGetAllItemsForPreviewQuery();
  const token = localStorage.getItem('token');
  const userId = token ? localStorage.getItem('userId') : null;
  const { addItem, isInCart, isMutating, mutationError } = useCart(userId);
  const [selectedItem, setSelectedItem] = useState<PreviewCatalogItem | null>(null);
  const [quantity, setQuantity] = useState(1);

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

  return (
    <>
      {mutationError && (
        <Alert severity="error" sx={{ maxWidth: 1100, mx: 'auto', mt: 2 }}>
          {mutationError}
        </Alert>
      )}
      <Box
        sx={{
          maxWidth: 1100,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: 4,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, 310px)',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        {items.map((item) => (
          <CatalogItem
            key={item.id}
            item={item}
            isInCart={isInCart(item.id)}
            onAddToCart={(item, quantity) => addItem(item.id, quantity)}
            onOpen={(item) => {
              setQuantity(1);
              setSelectedItem(item);
            }}
          />
        ))}
      </Box>
      <CatalogItemModal
        item={selectedItem}
        isOpen={!!selectedItem}
        onClose={closeModal}
        addItem={addItem}
        isInCart={isInCart}
        quantity={quantity}
        setQuantity={setQuantity}
        isMutating={isMutating}
      />
    </>
  );
}