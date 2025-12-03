// store/slices/taskSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TaskFilterState {
  search: string;
  status: string;
  priority: string;
  assigned_to: string;
  laptop: string;
  dueDateFrom: string;
  dueDateTo: string;
}

interface TaskPaginationState {
  currentPage: number;
  pageSize: number;
}

interface TaskState {
  filters: TaskFilterState;
  pagination: TaskPaginationState;
  showFilters: boolean;
  selectedTaskIds: number[];
  viewMode: 'list' | 'kanban';
}

const initialState: TaskState = {
  filters: {
    search: '',
    status: '',
    priority: '',
    assigned_to: '',
    laptop: '',
    dueDateFrom: '',
    dueDateTo: '',
  },
  pagination: {
    currentPage: 1,
    pageSize: 10,
  },
  showFilters: false,
  selectedTaskIds: [],
  viewMode: 'list',
};

const taskSlice = createSlice({
  name: 'task',
  initialState,
  reducers: {
    setTaskFilter: (state, action: PayloadAction<{ key: keyof TaskFilterState; value: string }>) => {
      const { key, value } = action.payload;
      
      if (state.filters[key] !== value) {
        state.filters[key] = value;
        state.pagination.currentPage = 1;
      }
    },
    setTaskFilters: (state, action: PayloadAction<Partial<TaskFilterState>>) => {
      const hasChanges = Object.entries(action.payload).some(
        ([key, value]) => state.filters[key as keyof TaskFilterState] !== value
      );
      
      if (hasChanges) {
        state.filters = { ...state.filters, ...action.payload };
        state.pagination.currentPage = 1;
      }
    },
    clearTaskFilters: (state) => {
      const hasFilters = Object.values(state.filters).some(value => value !== '');
      
      if (hasFilters || state.pagination.currentPage !== 1) {
        state.filters = initialState.filters;
        state.pagination.currentPage = 1;
      }
    },
    setTaskPage: (state, action: PayloadAction<number>) => {
      if (state.pagination.currentPage !== action.payload) {
        state.pagination.currentPage = action.payload;
      }
    },
    setTaskPageSize: (state, action: PayloadAction<number>) => {
      if (state.pagination.pageSize !== action.payload) {
        state.pagination.pageSize = action.payload;
        state.pagination.currentPage = 1;
      }
    },
    toggleTaskFilters: (state) => {
      state.showFilters = !state.showFilters;
    },
    setShowTaskFilters: (state, action: PayloadAction<boolean>) => {
      if (state.showFilters !== action.payload) {
        state.showFilters = action.payload;
      }
    },
    setSelectedTasks: (state, action: PayloadAction<number[]>) => {
      state.selectedTaskIds = action.payload;
    },
    addSelectedTask: (state, action: PayloadAction<number>) => {
      if (!state.selectedTaskIds.includes(action.payload)) {
        state.selectedTaskIds.push(action.payload);
      }
    },
    removeSelectedTask: (state, action: PayloadAction<number>) => {
      state.selectedTaskIds = state.selectedTaskIds.filter(id => id !== action.payload);
    },
    clearSelectedTasks: (state) => {
      if (state.selectedTaskIds.length > 0) {
        state.selectedTaskIds = [];
      }
    },
    setViewMode: (state, action: PayloadAction<'list' | 'kanban'>) => {
      if (state.viewMode !== action.payload) {
        state.viewMode = action.payload;
      }
    },
  },
});

export const {
  setTaskFilter,
  setTaskFilters,
  clearTaskFilters,
  setTaskPage,
  setTaskPageSize,
  toggleTaskFilters,
  setShowTaskFilters,
  setSelectedTasks,
  addSelectedTask,
  removeSelectedTask,
  clearSelectedTasks,
  setViewMode,
} = taskSlice.actions;

export default taskSlice.reducer;