// store/api/taskApi.ts
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// --------------------
// Types
// --------------------
interface User {
  id: number;
  name: string;
  email: string;
}

interface TaskItem {
  id: number;
  title: string;
  description: string;
  laptop: number;
  assigned_to: number;
  created_by: number;
  status: "pending" | "in_progress" | "completed" | "on_hold";
  priority: "low" | "medium" | "high" | "urgent";
  estimated_hours?: number;
  actual_hours?: number;
  date_assigned: string;
  due_date?: string;
  started_at?: string;
  completed_at?: string;
  progress_notes: string;
  completion_notes: string;
  created_at: string;
  updated_at: string;
  laptop_details: {
    id: number;
    name: string;
    brand: string;
    model: string;
    owner_name: string;
    status: string;
  };
  assigned_to_details: User;
  created_by_details: User;
}

interface CreateTaskRequest {
  title: string;
  description: string;
  laptop: number;
  assigned_to: number;
  priority: "low" | "medium" | "high" | "urgent";
  estimated_hours?: number;
  due_date?: string;
  progress_notes?: string;
}

interface UpdateTaskRequest extends Partial<CreateTaskRequest> {
  id: number;
  status?: "pending" | "in_progress" | "completed" | "on_hold";
  actual_hours?: number;
  completion_notes?: string;
}

interface TaskFilterParams {
  search?: string;
  status?: string;
  priority?: string;
  assigned_to?: number;
  laptop?: number;
  due_date_from?: string;
  due_date_to?: string;
  page?: number;
  page_size?: number;
}

interface TaskListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: TaskItem[];
}

interface TaskStatistics {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
  on_hold: number;
  high_priority: number;
  urgent_priority: number;
  overdue: number;
}

// --------------------
// Base Query
// --------------------
const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/",
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

const baseQueryWithReauth: typeof baseQuery = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    console.warn("Unauthorized request - user may need to login again");
  }

  return result;
};

// --------------------
// API Slice
// --------------------
export const taskApi = createApi({
  reducerPath: "taskApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Task", "TaskStatistics"],
  endpoints: (builder) => ({
    getTasks: builder.query<TaskListResponse, TaskFilterParams>({
      query: (params) => ({
        url: "tasks/",
        params: {
          ...params,
          page: params.page || 1,
          page_size: params.page_size || 10,
        },
      }),
      providesTags: ["Task"],
    }),

    getTask: builder.query<TaskItem, number>({
      query: (id) => `tasks/${id}/`,
      providesTags: (result, error, id) => [{ type: "Task", id }],
    }),

    createTask: builder.mutation<TaskItem, CreateTaskRequest>({
      query: (body) => ({
        url: "tasks/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Task", "TaskStatistics"],
    }),

    updateTask: builder.mutation<TaskItem, UpdateTaskRequest>({
      query: ({ id, ...body }) => ({
        url: `tasks/${id}/`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Task", id },
        "Task",
        "TaskStatistics",
      ],
    }),

    updateTaskStatus: builder.mutation<
      TaskItem,
      { id: number; status: string }
    >({
      query: ({ id, status }) => ({
        url: `tasks/${id}/update_status/`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Task", id },
        "Task",
        "TaskStatistics",
      ],
    }),

    deleteTask: builder.mutation<void, number>({
      query: (id) => ({
        url: `tasks/${id}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["Task", "TaskStatistics"],
    }),

    getTaskStatistics: builder.query<TaskStatistics, TaskFilterParams | void>({
      query: (params) => ({
        url: "tasks/statistics/",
        params,
      }),
      providesTags: ["TaskStatistics"],
    }),

    exportTasks: builder.mutation<Blob, TaskFilterParams | void>({
      query: (params) => ({
        url: "tasks/export/",
        params,
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Get tasks by laptop
    getTasksByLaptop: builder.query<TaskItem[], number>({
      query: (laptopId) => ({
        url: "tasks/",
        params: { laptop: laptopId },
      }),
      transformResponse: (response: TaskListResponse) => response.results,
      providesTags: ["Task"],
    }),

    // Get tasks assigned to specific user
    getMyTasks: builder.query<TaskListResponse, TaskFilterParams>({
      query: (params) => ({
        url: "tasks/my_tasks/",
        params: {
          ...params,
          page: params.page || 1,
          page_size: params.page_size || 10,
        },
      }),
      providesTags: ["Task"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useGetTaskStatisticsQuery,
  useExportTasksMutation,
  useGetTasksByLaptopQuery,
  useGetMyTasksQuery,
} = taskApi;