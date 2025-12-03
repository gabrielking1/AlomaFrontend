"use client";
import React, { useState, useCallback } from "react";
import { Search, Filter, Plus, Download, Users } from "lucide-react";
import UserTable from "./userTable";
import UserFormModal from "./userFormModal";
import {
  useGetUsersQuery,
  useGetUserStatisticsQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useExportUsersMutation,
  useBulkUserActionsMutation,
} from "@/store/api/userAPi";
import { User, Role } from "@/types";

// Types
export interface UserItem extends User {}

export interface UserFilterState {
  search: string;
  role: string;
  is_active: string;
  hire_date_from: string;
  hire_date_to: string;
  date_joined_from: string;
  date_joined_to: string;
}

export interface UserFormData {
    first_name: string
    last_name: string
    email: string
    employee_id: string
    role: Role
    phone_number: string
    hire_date: string
    is_active: boolean
    avatar?: File
    password?: string
    password_confirm?: string
}

const UserManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<string>('');
  
  const [filters, setFilters] = useState<UserFilterState>({
    search: '',
    role: '',
    is_active: '',
    hire_date_from: '',
    hire_date_to: '',
    date_joined_from: '',
    date_joined_to: '',
  });

  // RTK Query hooks
  const { data: userData, isLoading, refetch } = useGetUsersQuery({
    search: filters.search || undefined,
    role: filters.role || undefined,
    is_active: filters.is_active ? filters.is_active === 'true' : undefined,
    hire_date_from: filters.hire_date_from || undefined,
    hire_date_to: filters.hire_date_to || undefined,
    date_joined_from: filters.date_joined_from || undefined,
    date_joined_to: filters.date_joined_to || undefined,
    page: currentPage,
    page_size: 10,
  });

  const { data: statistics, isLoading: statsLoading } = useGetUserStatisticsQuery({
    search: filters.search || undefined,
    role: filters.role || undefined,
    is_active: filters.is_active ? filters.is_active === 'true' : undefined,
    hire_date_from: filters.hire_date_from || undefined,
    hire_date_to: filters.hire_date_to || undefined,
    date_joined_from: filters.date_joined_from || undefined,
    date_joined_to: filters.date_joined_to || undefined,
  });

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [exportUsers] = useExportUsersMutation();
  const [bulkUserActions] = useBulkUserActionsMutation();

  const handleFilterChange = (key: keyof UserFilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleEdit = (user: UserItem) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleDelete = async (userId: number) => {
    try {
      await deleteUser(userId).unwrap();
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const handleFormSubmit = async (formData: UserFormData) => {
    try {
      // Convert form data to FormData for file upload support
      const formDataObj = new FormData();
      
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (key === 'avatar' && value instanceof File) {
            formDataObj.append(key, value);
          } else if (typeof value === 'boolean') {
            formDataObj.append(key, value.toString());
          } else {
            formDataObj.append(key, value as string);
          }
        }
      });

      if (editingUser) {
        // For updates, we need to use PATCH with the user ID
        const updateData = { id: editingUser.id, ...formData };
        await updateUser(updateData).unwrap();
      } else {
        await createUser(formDataObj).unwrap();
      }
      
      setShowForm(false);
      setEditingUser(null);
    } catch (error) {
      console.error('Failed to save user:', error);
      throw error; // Re-throw to let the form handle the error state
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportUsers({
        search: filters.search || undefined,
        role: filters.role || undefined,
        is_active: filters.is_active ? filters.is_active === 'true' : undefined,
        hire_date_from: filters.hire_date_from || undefined,
        hire_date_to: filters.hire_date_to || undefined,
        date_joined_from: filters.date_joined_from || undefined,
        date_joined_to: filters.date_joined_to || undefined,
      }).unwrap();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedUsers.length === 0) return;
    
    try {
      await bulkUserActions({
        action: bulkAction as 'activate' | 'deactivate' | 'delete',
        user_ids: selectedUsers
      }).unwrap();
      
      setSelectedUsers([]);
      setBulkAction('');
    } catch (error) {
      console.error('Failed to perform bulk action:', error);
    }
  };

  const handleSelectUser = (userId: number, selected: boolean) => {
    setSelectedUsers(prev => 
      selected 
        ? [...prev, userId]
        : prev.filter(id => id !== userId)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected && userData?.results) {
      setSelectedUsers(userData.results.map(user => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      role: '',
      is_active: '',
      hire_date_from: '',
      hire_date_to: '',
      date_joined_from: '',
      date_joined_to: '',
    });
    setCurrentPage(1);
  };

  const roleOptions = [
    { value: '', label: 'All Roles' },
    { value: 'admin', label: 'Administrator' },
    { value: 'secretary', label: 'Secretary' },
    { value: 'engineer', label: 'Engineer' },
    { value: 'technician', label: 'Technician' },
    { value: 'manager', label: 'Manager' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ];

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {statistics && Object.entries(statistics).map(([key, value]) => {
          if (key === 'generated_at') return null;
          
          const getCardColor = (key: string) => {
            switch (key) {
              case 'total': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300';
              case 'active': return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300';
              case 'inactive': return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300';
              case 'recently_joined': return 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300';
              case 'recently_active': return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300';
              default: return 'bg-gray-50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300';
            }
          };
          
          return (
            <div key={key} className={`p-4 rounded-lg border ${getCardColor(key)}`}>
              <div className="text-2xl font-bold">
                {statsLoading ? '-' : value as number}
              </div>
              <div className="text-sm capitalize">
                {key.replace('_', ' ')}
              </div>
            </div>
          );
        })}
      </div>

      {/* Header with Search and Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search users..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-gray-300"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add User
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-gray-300"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-sm text-blue-700 dark:text-blue-300">
                {selectedUsers.length} user(s) selected
              </span>
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="px-3 py-1 text-sm border border-blue-300 rounded dark:bg-gray-700 dark:border-blue-600 dark:text-white"
              >
                <option value="">Select Action</option>
                <option value="activate">Activate</option>
                <option value="deactivate">Deactivate</option>
                <option value="delete">Delete</option>
              </select>
              <button
                onClick={handleBulkAction}
                disabled={!bulkAction}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Apply
              </button>
            </div>
            <button
              onClick={() => setSelectedUsers([])}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <select
              value={filters.role}
              onChange={(e) => handleFilterChange('role', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              {roleOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <select
              value={filters.is_active}
              onChange={(e) => handleFilterChange('is_active', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <div className="space-y-1">
              <label className="block text-xs text-gray-500 dark:text-gray-400">Hired From</label>
              <input
                type="date"
                value={filters.hire_date_from}
                onChange={(e) => handleFilterChange('hire_date_from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
            
            <div className="space-y-1">
              <label className="block text-xs text-gray-500 dark:text-gray-400">Hired To</label>
              <input
                type="date"
                value={filters.hire_date_to}
                onChange={(e) => handleFilterChange('hire_date_to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>
          </div>
          
          <div className="flex justify-end mt-4">
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* User Table Component */}
      <UserTable
        users={userData|| []}
        pagination={{
     currentPage,
     totalPages: userData ? Math.ceil(userData.length / 10) : 1,
     totalItems: userData?.length || 0,
     pageSize: 10,
   }}
        isLoading={isLoading}
        selectedUsers={selectedUsers}
        onSelectUser={handleSelectUser}
        onSelectAll={handleSelectAll}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onPageChange={handlePageChange}
      />

      {/* Form Modal Component */}
      <UserFormModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleFormSubmit}
        editingUser={editingUser}
      />
    </div>
  );
};

export default UserManagement;