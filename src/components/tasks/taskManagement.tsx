"use client";
import React, { useState, useCallback } from "react";
import { Search, Filter, Plus, Download, List, Kanban } from "lucide-react";
import TaskTable from "./taskTable";
import TaskFormModal from "./taskForm";
import {
  useGetTasksQuery,
  useGetTaskStatisticsQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
  useExportTasksMutation,
} from '@/store/api/taskApi';
import {
  useGetRepairsQuery as useGetLaptopsQuery, // For laptop dropdown
} from '@/store/api/repairApi';

// Types
export interface TaskItem {
  id: number;
  title: string;
  description: string;
  laptop: number;
  assigned_to: number;
  created_by: number;
  status: 'pending' | 'in_progress' | 'completed' | 'on_hold';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimated_hours?: string; // Backend returns string, not number
  actual_hours?: string | null; // Backend returns string or null
  date_assigned: string;
  due_date?: string;
  started_at?: string | null;
  completed_at?: string | null;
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
    owner_email: string;
    owner_phone: string;
    serial_number: string;
    status: string;
    issue_description: string;
    priority: string;
    estimated_cost: string;
    actual_cost: string | null;
    date_received: string;
    expected_completion: string;
    completed_date: string | null;
    created_at: string;
    updated_at: string;
    created_by: number;
    created_by_details: {
      id: number;
      email: string;
      first_name: string;
      last_name: string;
      full_name: string;
      employee_id: string;
      role: string;
      phone_number: string;
      hire_date: string | null;
      is_active: boolean;
      date_joined: string;
      last_login: string | null;
    };
  };
  assigned_to_details: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    employee_id: string;
    role: string;
    phone_number: string;
    hire_date: string | null;
    is_active: boolean;
    date_joined: string;
    last_login: string | null;
  };
  created_by_details: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    employee_id: string;
    role: string;
    phone_number: string;
    hire_date: string | null;
    is_active: boolean;
    date_joined: string;
    last_login: string | null;
  };
}

export interface TaskFilterState {
  search: string;
  status: string;
  priority: string;
  assigned_to: string;
  laptop: string;
  dueDateFrom: string;
  dueDateTo: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  laptop: string;
  assigned_to: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimated_hours: string;
  actual_hours: string;
  due_date: string;
  progress_notes: string;
  completion_notes: string;
  status: 'pending' | 'in_progress' | 'completed' | 'on_hold';
}

const TaskManagement: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  
  const [filters, setFilters] = useState<TaskFilterState>({
    search: '',
    status: '',
    priority: '',
    assigned_to: '',
    laptop: '',
    dueDateFrom: '',
    dueDateTo: '',
  });

  // RTK Query hooks
  const { data: taskData, isLoading, refetch } = useGetTasksQuery({
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    assigned_to: filters.assigned_to ? Number(filters.assigned_to) : undefined,
    laptop: filters.laptop ? Number(filters.laptop) : undefined,
    due_date_from: filters.dueDateFrom || undefined,
    due_date_to: filters.dueDateTo || undefined,
    page: currentPage,
    page_size: 10,
  });

  const { data: statistics, isLoading: statsLoading } = useGetTaskStatisticsQuery({
    search: filters.search || undefined,
    status: filters.status || undefined,
    priority: filters.priority || undefined,
    assigned_to: filters.assigned_to ? Number(filters.assigned_to) : undefined,
    laptop: filters.laptop ? Number(filters.laptop) : undefined,
    due_date_from: filters.dueDateFrom || undefined,
    due_date_to: filters.dueDateTo || undefined,
  });

  // Get laptops for dropdown
  const { data: laptopData } = useGetLaptopsQuery({
    page_size: 1000, // Get all laptops for dropdown
  });

  const [createTask] = useCreateTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [updateTaskStatus] = useUpdateTaskStatusMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const [exportTasks] = useExportTasksMutation();

  const handleFilterChange = (key: keyof TaskFilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleStatusUpdate = async (taskId: number, newStatus: string) => {
    try {
      await updateTaskStatus({ id: taskId, status: newStatus }).unwrap();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleEdit = (task: TaskItem) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const handleDelete = async (taskId: number) => {
    try {
      await deleteTask(taskId).unwrap();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleFormSubmit = async (formData: TaskFormData) => {
    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        laptop: Number(formData.laptop),
        assigned_to: Number(formData.assigned_to),
        priority: formData.priority,
        estimated_hours: formData.estimated_hours ? Number(formData.estimated_hours) : undefined,
        due_date: formData.due_date || undefined,
        progress_notes: formData.progress_notes || undefined,
      };

      if (editingTask) {
        await updateTask({ 
          id: editingTask.id, 
          ...taskData,
          status: formData.status,
          actual_hours: formData.actual_hours ? Number(formData.actual_hours) : undefined,
          completion_notes: formData.completion_notes || undefined,
        }).unwrap();
      } else {
        await createTask(taskData).unwrap();
      }
      
      setShowForm(false);
      setEditingTask(null);
    } catch (error) {
      console.error('Failed to save task:', error);
      throw error;
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportTasks({
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        assigned_to: filters.assigned_to ? Number(filters.assigned_to) : undefined,
        laptop: filters.laptop ? Number(filters.laptop) : undefined,
        due_date_from: filters.dueDateFrom || undefined,
        due_date_to: filters.dueDateTo || undefined,
      }).unwrap();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tasks-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {statistics && Object.entries(statistics).map(([key, value]) => (
          <div key={key} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {statsLoading ? '-' : value}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 capitalize">
              {key.replace('_', ' ')}
            </div>
          </div>
        ))}
      </div>

      {/* Header with Search and Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden dark:border-gray-600">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-3 py-2 text-sm ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-2 px-3 py-2 text-sm ${
                viewMode === 'kanban'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <Kanban className="w-4 h-4" />
              Board
            </button>
          </div>
          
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
            Add Task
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

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On Hold</option>
            </select>
            
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            
            <select
              value={filters.laptop}
              onChange={(e) => handleFilterChange('laptop', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            >
              <option value="">All Laptops</option>
              {laptopData?.results?.map((laptop) => (
                <option key={laptop.id} value={laptop.id}>
                  {laptop.brand} {laptop.model} - {laptop.name}
                </option>
              ))}
            </select>
            
            <input
              type="text"
              placeholder="Assigned To (User ID)"
              value={filters.assigned_to}
              onChange={(e) => handleFilterChange('assigned_to', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
            
            <input
              type="date"
              placeholder="Due From"
              value={filters.dueDateFrom}
              onChange={(e) => handleFilterChange('dueDateFrom', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
            
            <input
              type="date"
              placeholder="Due To"
              value={filters.dueDateTo}
              onChange={(e) => handleFilterChange('dueDateTo', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            />
          </div>
        </div>
      )}

      {/* Task Table Component */}
      <TaskTable
        tasks={taskData?.results || []}
        pagination={{
          currentPage,
          totalPages: taskData ? Math.ceil(taskData.count / 10) : 1,
          totalItems: taskData?.count || 0,
          pageSize: 10,
        }}
        isLoading={isLoading}
        onStatusUpdate={handleStatusUpdate}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onPageChange={handlePageChange}
      />

      {/* Form Modal Component */}
      <TaskFormModal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleFormSubmit}
        editingTask={editingTask}
        laptops={laptopData?.results || []}
      />
    </div>
  );
};

export default TaskManagement;