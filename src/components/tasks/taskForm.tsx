import React, { useState, useEffect } from "react";
import { X, Save, AlertCircle } from "lucide-react";
import { TaskItem, TaskFormData } from "./taskManagement";
import { toast } from "react-toastify";
import { useListUsersQuery } from "@/store/api/userAPi";

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: TaskFormData) => Promise<void>;
  editingTask: TaskItem | null;
  laptops: Array<{
    id: number;
    name: string;
    brand: string;
    model: string;
    owner_name: string;
    status: string;
  }>;
}

const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingTask,
  laptops
}) => {
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    laptop: '',
    assigned_to: '',
    priority: 'medium',
    estimated_hours: '',
    actual_hours: '',
    due_date: '',
    progress_notes: '',
    completion_notes: '',
    status: 'pending',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Use the correct hook and add error handling
  const { 
    data: usersData, 
    isLoading: usersLoading, 
    error: usersError,
    refetch: refetchUsers 
  } = useListUsersQuery();

  // Debug logging to see what's being returned
  useEffect(() => {
    if (usersData) {
      console.log('Users data:', usersData);
    }
    if (usersError) {
      console.error('Users error:', usersError);
    }
  }, [usersData, usersError]);

  // Initialize form data when modal opens or editing task changes
  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setFormData({
          title: editingTask.title || '',
          description: editingTask.description || '',
          laptop: editingTask.laptop?.toString() || '',
          assigned_to: editingTask.assigned_to?.toString() || '',
          priority: editingTask.priority,
          estimated_hours: editingTask.estimated_hours?.toString() || '',
          actual_hours: editingTask.actual_hours?.toString() || '',
          due_date: editingTask.due_date 
            ? new Date(editingTask.due_date).toISOString().slice(0, 16)
            : '',
          progress_notes: editingTask.progress_notes || '',
          completion_notes: editingTask.completion_notes || '',
          status: editingTask.status,
        });
      } else {
        // Reset form for new task
        setFormData({
          title: '',
          description: '',
          laptop: '',
          assigned_to: '',
          priority: 'medium',
          estimated_hours: '',
          actual_hours: '',
          due_date: '',
          progress_notes: '',
          completion_notes: '',
          status: 'pending',
        });
      }
      setFormErrors({});
      
      // Refetch users when modal opens to ensure fresh data
      if (!usersData && !usersLoading) {
        refetchUsers();
      }
    }
  }, [isOpen, editingTask, usersData, usersLoading, refetchUsers]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.title.trim()) errors.title = 'Task title is required';
    if (!formData.description.trim()) errors.description = 'Task description is required';
    if (!formData.laptop) errors.laptop = 'Laptop selection is required';
    if (!formData.assigned_to) errors.assigned_to = 'Assigned user is required';
    
    if (formData.estimated_hours && isNaN(Number(formData.estimated_hours))) {
      errors.estimated_hours = 'Estimated hours must be a valid number';
    }
    if (formData.actual_hours && isNaN(Number(formData.actual_hours))) {
      errors.actual_hours = 'Actual hours must be a valid number';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setFormLoading(true);
    
    try {
      await onSubmit(formData);
      toast.success(`Task ${editingTask ? 'updated' : 'created'} successfully`);
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(`Failed to ${editingTask ? 'update' : 'create'} task`);
    } finally {
      setFormLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  if (!isOpen) return null;

  // Render error state if users failed to load
  const renderUserOptions = () => {
    if (usersError) {
      return (
        <option value="" disabled>
          Error loading users - please refresh
        </option>
      );
    }
    
    if (usersLoading) {
      return (
        <option value="" disabled>
          Loading users...
        </option>
      );
    }
    
    if (!usersData || usersData.length === 0) {
      return (
        <option value="" disabled>
          No users available
        </option>
      );
    }
    
    return (
      <>
        <option value="">Select user</option>
        {usersData.map((user) => (
          <option key={user.id} value={user.id}>
            {user.full_name} ({user.email})
          </option>
        ))}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-[100000] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Glass effect backdrop */}
        <div
          className="fixed inset-0 backdrop-blur-md bg-black/20 dark:bg-black/40 transition-all duration-300 ease-in-out"
          onClick={onClose}
          style={{
            backdropFilter: 'blur(8px) saturate(1.2)',
            WebkitBackdropFilter: 'blur(8px) saturate(1.2)'
          }}
        />

        {/* Modal content with enhanced glass effect */}
        <div className="
          inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left 
          align-middle transition-all transform duration-300 ease-in-out
          bg-white/95 dark:bg-gray-800/95 
          backdrop-blur-xl
          shadow-2xl shadow-black/25 dark:shadow-black/60 
          rounded-2xl border border-white/20 dark:border-white/10
          hover:scale-[1.01] hover:shadow-blue-500/20 dark:hover:shadow-blue-400/20
        " style={{
          backdropFilter: 'blur(16px) saturate(1.5)',
          WebkitBackdropFilter: 'blur(16px) saturate(1.5)'
        }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              {editingTask ? 'Edit Task' : 'Add New Task'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors duration-200 hover:bg-gray-100/50 dark:hover:bg-gray-700/50 rounded-lg p-1"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Task Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                  formErrors.title ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                }`}
                placeholder="e.g., Replace MacBook Pro screen"
              />
              {formErrors.title && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {formErrors.title}
                </p>
              )}
            </div>

            {/* Description field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                  formErrors.description ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                }`}
                placeholder="Describe the task in detail..."
              />
              {formErrors.description && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {formErrors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Laptop field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Laptop *
                </label>
                <select
                  name="laptop"
                  value={formData.laptop}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                    formErrors.laptop ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                  }`}
                >
                  <option value="">Select laptop</option>
                  {laptops.map((laptop) => (
                    <option key={laptop.id} value={laptop.id}>
                      {laptop.brand} {laptop.model} - {laptop.name} ({laptop.owner_name})
                    </option>
                  ))}
                </select>
                {formErrors.laptop && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {formErrors.laptop}
                  </p>
                )}
              </div>

              {/* Assigned To field with better error handling */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Assigned To *
                </label>
                <select
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleInputChange}
                  disabled={usersLoading}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                    formErrors.assigned_to ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                  } ${usersLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {renderUserOptions()}
                </select>
                {formErrors.assigned_to && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {formErrors.assigned_to}
                  </p>
                )}
                {usersError && (
                  <p className="mt-1 text-sm text-yellow-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Failed to load users. Please refresh the page.
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:border-gray-600/50 dark:text-white transition-all duration-200"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              {editingTask && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:border-gray-600/50 dark:text-white transition-all duration-200"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Estimated Hours
                </label>
                <input
                  type="number"
                  name="estimated_hours"
                  value={formData.estimated_hours}
                  onChange={handleInputChange}
                  min="0"
                  step="0.5"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                    formErrors.estimated_hours ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                  }`}
                  placeholder="0"
                />
                {formErrors.estimated_hours && (
                  <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {formErrors.estimated_hours}
                  </p>
                )}
              </div>

              {editingTask && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Actual Hours
                  </label>
                  <input
                    type="number"
                    name="actual_hours"
                    value={formData.actual_hours}
                    onChange={handleInputChange}
                    min="0"
                    step="0.5"
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:text-white transition-all duration-200 ${
                      formErrors.actual_hours ? 'border-red-500' : 'border-gray-300/50 dark:border-gray-600/50'
                    }`}
                    placeholder="0"
                  />
                  {formErrors.actual_hours && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      {formErrors.actual_hours}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Due Date
              </label>
              <input
                type="datetime-local"
                name="due_date"
                value={formData.due_date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:border-gray-600/50 dark:text-white transition-all duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Progress Notes
              </label>
              <textarea
                name="progress_notes"
                value={formData.progress_notes}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:border-gray-600/50 dark:text-white transition-all duration-200"
                placeholder="Add progress notes..."
              />
            </div>

            {editingTask && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Completion Notes
                </label>
                <textarea
                  name="completion_notes"
                  value={formData.completion_notes}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/70 dark:bg-gray-700/70 backdrop-blur-sm dark:border-gray-600/50 dark:text-white transition-all duration-200"
                  placeholder="Add completion notes..."
                />
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200/50 dark:border-gray-600/50">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100/70 backdrop-blur-sm rounded-lg hover:bg-gray-200/70 dark:bg-gray-700/70 dark:text-gray-300 dark:hover:bg-gray-600/70 transition-all duration-200"
                disabled={formLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="px-4 py-2 bg-blue-600/90 backdrop-blur-sm text-white rounded-lg hover:bg-blue-700/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-all duration-200 hover:scale-105"
              >
                {formLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskFormModal;