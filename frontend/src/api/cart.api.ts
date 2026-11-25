import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { AddCartItemDto, CartItemDto, UpdateCartItemDto } from './dtos/cart.dto';

const REACT_APP_API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery: fetchBaseQuery({
    baseUrl: REACT_APP_API_BASE_URL,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    getCart: builder.query<CartItemDto[], string>({
      // The argument scopes the client cache; the server derives ownership from the JWT.
      query: () => '/cart',
      transformResponse: (items: CartItemDto[]) =>
        items.map((item) => ({
          ...item,
          product: item.product
            ? { ...item.product, cost: Number(item.product.cost) }
            : null,
        })),
      providesTags: ['Cart'],
    }),

    addCartItem: builder.mutation<CartItemDto[], AddCartItemDto>({
      query: (body) => ({
        url: '/cart/items',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),

    updateCartItem: builder.mutation<CartItemDto[], UpdateCartItemDto>({
      query: ({ productId, quantity }) => ({
        url: `/cart/items/${encodeURIComponent(productId)}`,
        method: 'PATCH',
        body: { quantity },
      }),
      invalidatesTags: ['Cart'],
    }),

    removeCartItem: builder.mutation<CartItemDto[], string>({
      query: (productId) => ({
        url: `/cart/items/${encodeURIComponent(productId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),

    clearCart: builder.mutation<CartItemDto[], void>({
      query: () => ({
        url: '/cart',
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} = cartApi;
