import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { IOrder } from './dtos';
import { CreateOrderRequestDto } from './dtos/create-order-request.dto';

const REACT_APP_API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

export const orderApi = createApi({
    reducerPath: 'orderApi',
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
    tagTypes: ['Order'],
    endpoints: (builder) => ({
        createOrder: builder.mutation<any, CreateOrderRequestDto>({
            query: (orderRequest) => ({
                url: '/orders',
                method: 'POST',
                body: orderRequest,
            }),
            invalidatesTags: ['Order'],
        }),

        getAllOrdersByUserId: builder.query<IOrder[], string>({
            query: (id) => `/orders/${id}`,
            providesTags: ['Order'],
        }),

    }),
});

export const {
    useCreateOrderMutation,
    useGetAllOrdersByUserIdQuery,
    useLazyGetAllOrdersByUserIdQuery,
} = orderApi;