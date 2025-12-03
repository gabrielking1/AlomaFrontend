import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { User } from "../types";

// API Response Types
interface AuthResponse {
  user: User;
  message: string;
  login_time: string;
}

interface SessionCheck {
  authenticated: boolean;
  message: string;
  user?: User;
}

interface UserStatistics {
  total: number;
  active: number;
  inactive: number;
  recently_joined: number;
  recently_active: number;
  admin: number;
  secretary: number;
  engineer: number;
  technician: number;
  manager: number;
  generated_at: string;
}

interface UserListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: User[];
}

interface UserFilters {
  search?: string;
  role?: string;
  is_active?: boolean;
  hire_date_from?: string;
  hire_date_to?: string;
  date_joined_from?: string;
  date_joined_to?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

interface BulkActionRequest {
  action: 'activate' | 'deactivate' | 'delete';
  user_ids: number[];
}

interface BulkActionResponse {
  message: string;
  affected_count: number;
}

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/",
    credentials: "include", // send cookies
    prepareHeaders: (headers, { endpoint }) => {
      // Don't set Content-Type for file uploads, let browser set it with boundary
      if (endpoint === 'createUser' || endpoint === 'updateUser') {
        // Let the browser set Content-Type automatically for FormData
        return headers;
      }
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["User", "UserStats"],
  endpoints: (builder) => ({
    // Authentication endpoints
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({
        url: "auth/login/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["User", "UserStats"],
    }),

    refresh: builder.mutation<{ message: string; refresh_time: string }, void>({
      query: () => ({
        url: "auth/refresh/",
        method: "POST",
      }),
    }),

    logout: builder.mutation<{ message: string; logout_time: string }, void>({
      query: () => ({
        url: "auth/logout/",
        method: "POST",
      }),
      invalidatesTags: ["User", "UserStats"],
    }),

    verifyToken: builder.query<{ valid: boolean; user: User }, void>({
      query: () => "auth/verify/",
      providesTags: ["User"],
    }),

    checkSession: builder.query<SessionCheck, void>({
      query: () => "auth/check-session/",
      providesTags: ["User"],
    }),

    getProfile: builder.query<User, void>({
      query: () => "auth/profile/",
      providesTags: ["User"],
    }),

    updateProfile: builder.mutation<{ user: User; message: string }, Partial<User>>({
      query: (body) => ({
        url: "auth/profile/update/",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["User"],
    }),

    getPermissions: builder.query<any, void>({
      query: () => "auth/permissions/",
      providesTags: ["User"],
    }),

    getDashboardStats: builder.query<any, void>({
      query: () => "auth/dashboard/",
    }),

    // User Management endpoints
    getUsers: builder.query<User[], UserFilters>({ // Changed return type to User[]
      query: (filters) => {
        const params = new URLSearchParams();
        
        // Add filters to URL params
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.append(key, value.toString());
          }
        });
        
        return `users/?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }],
    }),

    getUserById: builder.query<User, number>({
      query: (id) => `users/${id}/`,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),

    createUser: builder.mutation<{ user: User; message: string }, FormData>({
      query: (body) => ({
        url: "users/",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "UserStats"],
    }),

    updateUser: builder.mutation<
      { user: User; message: string },
      Partial<User> & { id: number }
    >({
      query: ({ id, ...body }) => {
        // Check if body contains a File (avatar)
        const hasFile = Object.values(body).some(value => value instanceof File);
        
        if (hasFile) {
          // Use FormData for file uploads
          const formData = new FormData();
          Object.entries(body).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              if (value instanceof File) {
                formData.append(key, value);
              } else if (typeof value === 'boolean') {
                formData.append(key, value.toString());
              } else {
                formData.append(key, value as string);
              }
            }
          });
          
          return {
            url: `users/${id}/`,
            method: "PATCH",
            body: formData,
          };
        } else {
          // Use JSON for regular updates
          return {
            url: `users/${id}/`,
            method: "PATCH",
            body,
          };
        }
      },
      invalidatesTags: (result, error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
        "UserStats",
      ],
    }),

    deleteUser: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `users/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
        "UserStats",
      ],
    }),

    getUserStatistics: builder.query<UserStatistics, UserFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        
        // Add filters to URL params (same as main query)
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.append(key, value.toString());
          }
        });
        
        return `users/statistics/?${params.toString()}`;
      },
      providesTags: ["UserStats"],
    }),

    exportUsers: builder.mutation<Blob, UserFilters>({
      query: (filters) => ({
        url: "users/export/",
        method: "POST",
        body: filters,
        responseHandler: (response) => response.blob(),
      }),
    }),

    bulkUserActions: builder.mutation<BulkActionResponse, BulkActionRequest>({
      query: (body) => ({
        url: "users/bulk-actions/",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "UserStats"],
    }),

    // Legacy endpoints for backward compatibility
    listUsers: builder.query<User[], void>({
  query: () => "users/",
  // Remove transformResponse since API returns plain array, not paginated response
  providesTags: ["User"],
}),

    getUser: builder.query<User, number>({
      query: (id) => `users/${id}/`,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),
  }),
});

export const {
  // Authentication hooks
  useLoginMutation,
  useRefreshMutation,
  useLogoutMutation,
  useVerifyTokenQuery,
  useCheckSessionQuery,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetPermissionsQuery,
  useGetDashboardStatsQuery,
  
  // User Management hooks
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetUserStatisticsQuery,
  useExportUsersMutation,
  useBulkUserActionsMutation,
  
  // Legacy hooks (for backward compatibility)
  useListUsersQuery,
  useGetUserQuery,
} = userApi;