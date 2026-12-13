import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { IUser, RegisterUserDto } from './dtos/user.dto';

const REACT_APP_API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: fetchBaseQuery({
    baseUrl: REACT_APP_API_BASE_URL,
    prepareHeaders: (headers, { endpoint }) => {
      const protectedEndpoints = [
        'getUserById',
        'verifyUser',
        'logoutUser',
        'updateUserProfile',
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
    getUserById: builder.query<IUser, string>({
      query: (id) => `/users/${id}`,
      providesTags: ['User'],
    }),

    verifyUser: builder.query<
      { valid: boolean; user: { sub?: string; id?: string } },
      void
    >({
      query: () => '/users/verify',
      providesTags: ['User'],
    }),

    registerUser: builder.mutation<any, RegisterUserDto>({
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
        } catch (error) {
          console.error('Registration failed:', error);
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
        } catch (error) {
          console.error('Login failed:', error);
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
        } catch (error) {
          console.error('Logout failed:', error);
        } finally {
          localStorage.removeItem('token');
          localStorage.removeItem('userId');
        }
      },
    }),

    updateUserProfile: builder.mutation<IUser, FormData>({
      query: (body) => ({
        url: '/users/profile',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useVerifyUserQuery,
  useGetUserByIdQuery,
  useLazyGetUserByIdQuery,
  useRegisterUserMutation,
  useLoginUserMutation,
  useLogoutUserMutation,
  useUpdateUserProfileMutation,
} = userApi;