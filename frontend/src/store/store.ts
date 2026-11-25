import { configureStore } from '@reduxjs/toolkit';
import { userApi } from '../api/user.api';
import { catalogApi } from '../api/catalog.api';
import { orderApi } from '../api/order.api';
import { cartApi } from '../api/cart.api';

export const store = configureStore({
  reducer: {
    [userApi.reducerPath]: userApi.reducer,
    [catalogApi.reducerPath]: catalogApi.reducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [cartApi.reducerPath]: cartApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      userApi.middleware,
      catalogApi.middleware,
      orderApi.middleware,
      cartApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;