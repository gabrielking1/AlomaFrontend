// store/api/repairApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// --------------------
// Types
// --------------------
interface RepairItem {
  id: number;
  name: string;
  owner_name: string;
  owner_email?: string;
  owner_phone?: string;
  model: string;
  brand: string;
  serial_number?: string;
  issue_description: string;
  status: "pending" | "in_progress" | "completed" | "not_assigned";
  priority: "low" | "medium" | "high";
  estimated_cost?: number;
  actual_cost?: number;
  date_received: string;
  expected_completion?: string;
  completed_date?: string;
  created_by_details: {
    id: number;
    name: string;
    email: string;
  };
}

interface CreateRepairRequest {
  name: string;
  owner_name: string;
  owner_email?: string;
  owner_phone?: string;
  model: string;
  brand: string;
  serial_number?: string;
  issue_description: string;
  priority: "low" | "medium" | "high";
  estimated_cost?: number;
  expected_completion?: string;
}

interface UpdateRepairRequest extends Partial<CreateRepairRequest> {
  id: number;
}

interface FilterParams {
  search?: string;
  status?: string;
  priority?: string;
  brand?: string;
  date_received_from?: string;
  date_received_to?: string;
  page?: number;
  page_size?: number;
}

interface RepairListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: RepairItem[];
}

interface Statistics {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
  not_assigned: number;
  high_priority: number;
  overdue: number;
}

// --------------------
// Base Query - SAME AS USER API
// --------------------
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/",
  credentials: "include", // This handles HttpOnly cookies automatically
  prepareHeaders: (headers) => {
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

// Simple base query with minimal error handling
// Since we're using HttpOnly cookies, we don't need manual token refresh
const baseQueryWithReauth: typeof baseQuery = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // If we get a 401, the user needs to login again
  if (result.error && result.error.status === 401) {
    console.warn("Unauthorized request - user may need to login again");
    // You could dispatch a logout action here if needed
    // For now, just let the error bubble up
  }

  return result;
};

// --------------------
// API Slice
// --------------------
export const repairApi = createApi({
  reducerPath: "repairApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Repair", "Statistics"],
  endpoints: (builder) => ({
    getRepairs: builder.query<RepairListResponse, FilterParams>({
      query: (params) => ({
        url: "laptops/",
        params: {
          ...params,
          page: params.page || 1,
          page_size: params.page_size || 10,
        },
      }),
      providesTags: ["Repair"],
    }),

    getRepair: builder.query<RepairItem, number>({
      query: (id) => `laptops/${id}/`,
      providesTags: (result, error, id) => [{ type: "Repair", id }],
    }),

    createRepair: builder.mutation<RepairItem, CreateRepairRequest>({
      query: (body) => ({
        url: "laptops/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Repair", "Statistics"],
    }),

    updateRepair: builder.mutation<RepairItem, UpdateRepairRequest>({
      query: ({ id, ...body }) => ({
        url: `laptops/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Repair", id },
        "Repair",
        "Statistics",
      ],
    }),

    updateRepairStatus: builder.mutation<
      RepairItem,
      { id: number; status: string }
    >({
      query: ({ id, status }) => ({
        url: `laptops/${id}/update_status/`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Repair", id },
        "Repair",
        "Statistics",
      ],
    }),

    deleteRepair: builder.mutation<void, number>({
      query: (id) => ({
        url: `laptops/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["Repair", "Statistics"],
    }),

    getStatistics: builder.query<Statistics, FilterParams | void>({
      query: (params) => ({
        url: "laptops/statistics/",
        params,
      }),
      providesTags: ["Statistics"],
    }),

    exportRepairs: builder.mutation<Blob, FilterParams | void>({
      query: (params) => ({
        url: "laptops/export/",
        params,
        responseHandler: (response) => response.blob(),
      }),
    }),

    getRepairTrends: builder.query<any[], { timeframe: string }>({
  query: ({ timeframe }) => ({
    url: "laptops/trends/",
    params: { timeframe },
  }),
  providesTags: ["Statistics"],
}),

    customerLogin: builder.mutation<
      { success: boolean; message?: string; email?: string; error?: string },
      { email: string }
    >({
      query: (body) => ({
        url: "customer-login/",
        method: "POST",
        body,
      }),
    }),

    getCustomerRepairs: builder.query<
      { repairs: RepairItem[]; total: number; email: string; message?: string },
      { email: string }
    >({
      query: ({ email }) => ({
        url: "customer-repairs/",
        params: { email },
      }),
    }),

  }),
});

export const {
  useGetRepairsQuery,
  useGetRepairQuery,
  useCreateRepairMutation,
  useUpdateRepairMutation,
  useUpdateRepairStatusMutation,
  useDeleteRepairMutation,
  useGetStatisticsQuery,
  useExportRepairsMutation,
  useGetRepairTrendsQuery,
  useCustomerLoginMutation,
  useGetCustomerRepairsQuery,
} = repairApi;