"use client";
import React, { useState } from "react";
import { Search, Filter, Plus, Download } from "lucide-react";
import RepairTable from "./repairTable";
import RepairFormModal from "./repairForms";
import {
  useGetRepairsQuery,
  useGetStatisticsQuery,
  useCreateRepairMutation,
  useUpdateRepairMutation,
  useUpdateRepairStatusMutation,
  useDeleteRepairMutation,
  useExportRepairsMutation,
} from  "@/store/api/repairApi";

// Types
export interface RepairItem {
  id: number;
  name: string;
  owner_name: string;
  owner_email?: string;
  owner_phone?: string;
  model: string;
  brand: string;
  serial_number?: string;
  issue_description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'not_assigned';
  priority: 'low' | 'medium' | 'high';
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

export interface FilterState {
  search: string;
  status: string;
  priority: string;
  brand: string;
  dateFrom: string;
  dateTo: string;
}

export interface RepairFormData {
  name: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  model: string;
  brand: string;
  serial_number: string;
  issue_description: string;
  status: 'not_assigned' | 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  estimated_cost: string;
  actual_cost: string;
  expected_completion: string;
}

const RepairManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRepair, setEditingRepair] = useState<RepairItem | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: '',
    priority: '',
    brand: '',
    dateFrom: '',
    dateTo: '',
  });

  // RTK Query hooks
  const { data: repairData, isLoading } = useGetRepairsQuery({
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    brand: filters.brand || undefined,
    date_received_from: filters.dateFrom || undefined,
    date_received_to: filters.dateTo || undefined,
    page: currentPage,
    page_size: 10,
  });

  const { data: statistics, isLoading: statsLoading } = useGetStatisticsQuery({
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    brand: filters.brand || undefined,
    date_received_from: filters.dateFrom || undefined,
    date_received_to: filters.dateTo || undefined,
  });

  const [createRepair] = useCreateRepairMutation();
  const [updateRepair] = useUpdateRepairMutation();
  const [updateRepairStatus] = useUpdateRepairStatusMutation();
  const [deleteRepair] = useDeleteRepairMutation();
  const [exportRepairs] = useExportRepairsMutation();

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleStatusUpdate = async (repairId: number, newStatus: string) => {
    try {
      await updateRepairStatus({ id: repairId, status: newStatus }).unwrap();
    } catch (error) {
      console.error('Failed to update status:', error);
      // You might want to show a toast notification here
    }
  };

  const handleEdit = (repair: RepairItem) => {
    setEditingRepair(repair);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingRepair(null);
    setShowForm(true);
  };

  const handleDelete = async (repairId: number) => {
    try {
      await deleteRepair(repairId).unwrap();
    } catch (error) {
      console.error('Failed to delete repair:', error);
      // You might want to show a toast notification here
    }
  };

  const handleFormSubmit = async (formData: RepairFormData) => {
    try {
      const repairData = {
        name: formData.name,
        owner_name: formData.owner_name,
        owner_email: formData.owner_email || undefined,
        owner_phone: formData.owner_phone || undefined,
        model: formData.model,
        brand: formData.brand,
        serial_number: formData.serial_number || undefined,
        issue_description: formData.issue_description,
        priority: formData.priority,
        estimated_cost: formData.estimated_cost ? Number(formData.estimated_cost) : undefined,
        expected_completion: formData.expected_completion || undefined,
      };

      if (editingRepair) {
        await updateRepair({ id: editingRepair.id, ...repairData }).unwrap();
      } else {
        await createRepair(repairData).unwrap();
      }
      
      setShowForm(false);
      setEditingRepair(null);
    } catch (error) {
      console.error('Failed to save repair:', error);
      // You might want to show a toast notification here
      throw error; // Re-throw to let the form handle the error state
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportRepairs({
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        brand: filters.brand || undefined,
        date_received_from: filters.dateFrom || undefined,
        date_received_to: filters.dateTo || undefined,
      }).unwrap();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `repairs-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export:', error);
      // You might want to show a toast notification here
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
        {statistics && Object.entries(statistics).map(([key, value]) => (
          <div key={key} className="group relative overflow-hidden bg-gradient-to-br from-white via-white to-gray-50/50 dark:from-gray-900/95 dark:via-gray-800/90 dark:to-gray-900/95 p-6 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-lg shadow-gray-200/20 dark:shadow-gray-900/40 hover:shadow-xl hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 group-hover:text-blue-900 dark:group-hover:text-blue-100 transition-colors duration-300">
                {statsLoading ? (
                  <div className="animate-pulse bg-gray-300 dark:bg-gray-600 h-8 w-12 rounded"></div>
                ) : (
                  value
                )}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300 font-medium capitalize group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-300">
                {key.replace('_', ' ')}
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-xl group-hover:blur-2xl transition-all duration-300"></div>
          </div>
        ))}
      </div>

      {/* Header with Search and Actions */}
      <div className="bg-gradient-to-r from-white via-white to-gray-50/50 dark:from-gray-900/95 dark:via-gray-800/90 dark:to-gray-900/95 p-6 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-lg shadow-gray-200/20 dark:shadow-gray-900/40 backdrop-blur-sm">
        <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          <div className="flex-1 max-w-md">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-5 h-5 group-focus-within:text-blue-500 transition-colors duration-200" />
              <input
                type="text"
                placeholder="Search repairs..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-5 py-3 border rounded-xl transition-all duration-200 font-medium ${
                showFilters
                  ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-600 dark:bg-blue-900/20 dark:text-blue-300 shadow-md'
                  : 'border-gray-300/60 dark:border-gray-600/60 bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/60 shadow-sm hover:shadow-md'
              } backdrop-blur-sm`}
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 font-medium hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              Add Repair
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-3 border border-gray-300/60 dark:border-gray-600/60 bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/60 shadow-sm hover:shadow-md transition-all duration-200 font-medium backdrop-blur-sm"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-gradient-to-br from-white via-white to-gray-50/50 dark:from-gray-900/95 dark:via-gray-800/90 dark:to-gray-900/95 p-6 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 shadow-lg shadow-gray-200/20 dark:shadow-gray-900/40 backdrop-blur-sm animate-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white"
              >
                <option value="">All Status</option>
                <option value="not_assigned">Not Assigned</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white"
              >
                <option value="">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Brand</label>
              <input
                type="text"
                placeholder="Filter by brand..."
                value={filters.brand}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">From Date</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">To Date</label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300/60 dark:border-gray-600/60 rounded-xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 dark:focus:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* Repair Table Component */}
      <RepairTable
        repairs={repairData?.results || []}
        pagination={{
          currentPage,
          totalPages: repairData ? Math.ceil(repairData.count / 10) : 1,
          totalItems: repairData?.count || 0,
          pageSize: 10,
        }}
        isLoading={isLoading}
        onStatusUpdate={handleStatusUpdate}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onPageChange={handlePageChange}
      />

      {/* Form Modal Component */}
      <RepairFormModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleFormSubmit}
        editingRepair={editingRepair}
      />
    </div>
  );
};

export default RepairManagement;