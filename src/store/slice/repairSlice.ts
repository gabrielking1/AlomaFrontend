// store/slices/repairSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
interface FilterState {
  search: string;
  status: string;
  priority: string;
  brand: string;
  dateFrom: string;
  dateTo: string;
}

interface PaginationState {
  currentPage: number;
  pageSize: number;
}

interface RepairState {
  filters: FilterState;
  pagination: PaginationState;
  showFilters: boolean;
  selectedRepairIds: number[];
}

const initialState: RepairState = {
  filters: {
    search: '',
    status: '',
    priority: '',
    brand: '',
    dateFrom: '',
    dateTo: '',
  },
  pagination: {
    currentPage: 1,
    pageSize: 10,
  },
  showFilters: false,
  selectedRepairIds: [],
};

const repairSlice = createSlice({
  name: 'repair',
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<{ key: keyof FilterState; value: string }>) => {
      const { key, value } = action.payload;
      
      // Check if the filter value is actually changing to avoid unnecessary resets
      if (state.filters[key] !== value) {
        state.filters[key] = value;
        // Only reset to first page when filters actually change
        state.pagination.currentPage = 1;
      }
    },
    setFilters: (state, action: PayloadAction<Partial<FilterState>>) => {
      const hasChanges = Object.entries(action.payload).some(
        ([key, value]) => state.filters[key as keyof FilterState] !== value
      );
      
      if (hasChanges) {
        state.filters = { ...state.filters, ...action.payload };
        state.pagination.currentPage = 1;
      }
    },
    clearFilters: (state) => {
      // Only reset if filters are not already clear
      const hasFilters = Object.values(state.filters).some(value => value !== '');
      
      if (hasFilters || state.pagination.currentPage !== 1) {
        state.filters = initialState.filters;
        state.pagination.currentPage = 1;
      }
    },
    setPage: (state, action: PayloadAction<number>) => {
      if (state.pagination.currentPage !== action.payload) {
        state.pagination.currentPage = action.payload;
      }
    },
    setPageSize: (state, action: PayloadAction<number>) => {
      if (state.pagination.pageSize !== action.payload) {
        state.pagination.pageSize = action.payload;
        state.pagination.currentPage = 1;
      }
    },
    toggleFilters: (state) => {
      state.showFilters = !state.showFilters;
    },
    setShowFilters: (state, action: PayloadAction<boolean>) => {
      if (state.showFilters !== action.payload) {
        state.showFilters = action.payload;
      }
    },
    setSelectedRepairs: (state, action: PayloadAction<number[]>) => {
      state.selectedRepairIds = action.payload;
    },
    addSelectedRepair: (state, action: PayloadAction<number>) => {
      if (!state.selectedRepairIds.includes(action.payload)) {
        state.selectedRepairIds.push(action.payload);
      }
    },
    removeSelectedRepair: (state, action: PayloadAction<number>) => {
      state.selectedRepairIds = state.selectedRepairIds.filter(id => id !== action.payload);
    },
    clearSelectedRepairs: (state) => {
      if (state.selectedRepairIds.length > 0) {
        state.selectedRepairIds = [];
      }
    },
  },
});

export const {
  setFilter,
  setFilters,
  clearFilters,
  setPage,
  setPageSize,
  toggleFilters,
  setShowFilters,
  setSelectedRepairs,
  addSelectedRepair,
  removeSelectedRepair,
  clearSelectedRepairs,
} = repairSlice.actions;

export default repairSlice.reducer;