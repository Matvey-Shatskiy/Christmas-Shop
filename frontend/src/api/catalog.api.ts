import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  CatalogItemDto,
  CreateCatalogItemDto,
  CatalogItemPaginated,
  UpdateCatalogItemDto,
} from './dtos';

const REACT_APP_API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

export const catalogApi = createApi({
  reducerPath: 'catalogApi',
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
  tagTypes: ['Catalog'],
  endpoints: (builder) => ({
    getAllItems: builder.query<
      CatalogItemPaginated,
      {
        page: number;
        limit: number;
        isHot: boolean;
        search?: string;
        minPrice: number;
        maxPrice: number;
        sortBy: string;
        category?: string[];
      }
    >({
      query: ({ page, limit, search, isHot, minPrice, maxPrice, sortBy, category }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          isHot: String(isHot),
          search: search ?? '',
          minPrice: String(minPrice),
          maxPrice: String(maxPrice),
          sortBy,
        });

        category?.forEach((cat) => params.append('category', cat));

        return `catalog?${params.toString()}`;
      },
      transformResponse: (response: CatalogItemPaginated) => ({
        ...response,
        items: response.items.map((item) => ({
          ...item,
          cost: Number(item.cost),
        })),
      }),
      providesTags: ['Catalog'],
    }),

    getItemById: builder.query<CatalogItemDto, string>({
      query: (id) => `/catalog/${id}`,
      transformResponse: (response: CatalogItemDto) => ({
        ...response,
        cost: Number(response.cost),
      }),
      providesTags: ['Catalog'],
    }),

    getAllItemsByUserId: builder.query<CatalogItemDto[], string>({
      query: (userId) => `/catalog/user/${userId}`,
      transformResponse: (response: CatalogItemDto[]) => {
        return response.map((item) => ({
          ...item,
          cost: Number(item.cost),
        }));
      },
      providesTags: ['Catalog'],
    }),

    verifyAdminPassword: builder.mutation<boolean, string>({
      query: (password) => ({
        url: '/catalog/verify',
        method: 'POST',
        body: { password },
      }),
      transformResponse: (response: { valid: boolean }) => response.valid,
    }),

    createItem: builder.mutation<CatalogItemDto, CreateCatalogItemDto>({
      query: (newItem) => ({
        url: '/catalog',
        method: 'POST',
        body: newItem,
      }),
      invalidatesTags: ['Catalog'],
    }),

    uploadCatalogImage: builder.mutation<{ imageUrl: string }, File>({
      query: (file) => {
        const body = new FormData();
        body.append('file', file);

        return {
          url: '/catalog/upload',
          method: 'POST',
          body,
        };
      },
    }),

    updateItemById: builder.mutation<CatalogItemDto, UpdateCatalogItemDto >({
      query: ({ id, ...updateData }) => ({
        url: `/catalog/${id}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: ['Catalog'],
    }),

    deleteItemById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/catalog/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Catalog'],
    }),
  }),
});

export const {
  useGetAllItemsQuery,
  useLazyGetAllItemsQuery,
  useGetItemByIdQuery,
  useGetAllItemsByUserIdQuery,
  useLazyGetItemByIdQuery,
  useVerifyAdminPasswordMutation,
  useCreateItemMutation,
  useUploadCatalogImageMutation,
  useUpdateItemByIdMutation,
  useDeleteItemByIdMutation,
} = catalogApi;