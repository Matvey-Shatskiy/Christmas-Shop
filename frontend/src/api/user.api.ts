import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const REACT_APP_API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({
    baseUrl: REACT_APP_API_BASE_URL,
    prepareHeaders: (headers, { endpoint }) => {
      const protectedEndpoints = [
        'getUserById',
        'getAllUsersWithFilter',
        'logoutUser',
      ];

      if (!protectedEndpoints.includes(endpoint)) {
        return headers;
      }

      const token = localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getUserById: builder.query<any, string>({
      query: (id) => `/users/${id}`,
      providesTags: ['User'],
    }),

    getAllUsersWithFilter: builder.query<any, { name?: string, email?: string }>({
      query: (filter) => {
        const { name, email } = filter;
        const params = new URLSearchParams();
        if (name) {
          params.set('name', name);
        }
        if (email) {
          params.set('email', email);
        }
        return `/users?${params.toString()}`;
      }
    }),

    registerUser: builder.mutation<any, { name: string; email: string; password: string }>({
      query: (credentials) => ({
        url: '/users/register',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.id) {
            localStorage.setItem('userId', data.id);
          }
        } catch {
          // Ошибка регистрации обрабатывается в форме Register.
        }
      },
    }),

    loginUser: builder.mutation<any, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/users/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data && data.jwt_token) {
            localStorage.setItem('token', data.jwt_token);
          }
          if (data?.id) {
            localStorage.setItem('userId', data.id);
          }
        } catch {
        }
      },
    }),

    logoutUser: builder.mutation<any, string>({
      query: (userId) => ({
        url: '/users/logout',
        method: 'POST',
        body: { userId },
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
        }
      },
    }),
  }),
});

export const {
  useGetUserByIdQuery,
  useLazyGetUserByIdQuery,
  useGetAllUsersWithFilterQuery,
  useRegisterUserMutation,
  useLoginUserMutation,
  useLogoutUserMutation,
} = userApi;