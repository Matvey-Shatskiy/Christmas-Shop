import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  FullCatalogItem,
  CreateCatalogItemDto,
  PreviewCatalogItem,
  PreviewCatalogItemPaginated,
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
    getAllItemsForPreview: builder.query<
      PreviewCatalogItemPaginated,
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
      transformResponse: (response: PreviewCatalogItemPaginated) => ({
        ...response,
        items: response.items.map((item) => ({
          ...item,
          cost: Number(item.cost),
        })),
      }),
      providesTags: ['Catalog'],
    }),

    getPreviewItemById: builder.query<PreviewCatalogItem, string>({
      query: (id) => `/catalog/preview/${id}`,
      transformResponse: (response: PreviewCatalogItem) => ({
        ...response,
        cost: Number(response.cost),
      }),
      providesTags: ['Catalog'],
    }),

    getFullItemById: builder.query<FullCatalogItem, string>({
      query: (id) => `/catalog/${id}`,
      transformResponse: (response: FullCatalogItem) => ({
        ...response,
        cost: Number(response.cost),
      }),
      providesTags: ['Catalog'],
    }),

    createItem: builder.mutation<FullCatalogItem, CreateCatalogItemDto>({
      query: (newItem) => ({
        url: '/catalog',
        method: 'POST',
        body: newItem,
      }),
      invalidatesTags: ['Catalog'],
    }),

    updateItemById: builder.mutation<
      FullCatalogItem,
      { id: string; updateData: Partial<CreateCatalogItemDto> }
    >({
      query: ({ id, updateData }) => ({
        url: `/catalog/${id}`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: ['Catalog'],
    }),
  }),
});


export const {
  useGetAllItemsForPreviewQuery,
  useLazyGetAllItemsForPreviewQuery,
  useGetPreviewItemByIdQuery,
  useGetFullItemByIdQuery,
  useLazyGetFullItemByIdQuery,
  useLazyGetPreviewItemByIdQuery,
  useCreateItemMutation,
  useUpdateItemByIdMutation,
} = catalogApi;