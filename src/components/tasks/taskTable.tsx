import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { Edit, Trash2, AlertCircle, Clock, User, Laptop } from "lucide-react";
import { TaskItem } from "./taskManagement";
import { toast } from "react-toastify";

interface TaskTableProps {
  tasks: TaskItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
  };
  isLoading: boolean;
  onStatusUpdate: (taskId: number, newStatus: string) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (taskId: number) => void;
  onPageChange: (page: number) => void;
}

const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
  pagination,
  isLoading,
  onStatusUpdate,
  onEdit,
  onDelete,
  onPageChange
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'primary';
      case 'pending': return 'warning';
      case 'on_hold': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'success';
      default: return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatHours = (hours: string | number | null | undefined) => {
    if (!hours || hours === null) return '-';
    // Handle both string and number values
    const numericHours = typeof hours === 'string' ? parseFloat(hours) : hours;
    return isNaN(numericHours) ? '-' : `${numericHours}h`;
  };

  const isOverdue = (dueDate: string | undefined) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const handleDeleteConfirm = (taskId: number) => {
    onDelete(taskId);
    toast.success('Task deleted successfully');
    setShowDeleteDialog(null);
  };

  const Pagination = () => {
    const { currentPage, totalPages } = pagination;
    const pagesAroundCurrent = Array.from(
      { length: Math.min(3, totalPages) },
      (_, i) => i + Math.max(currentPage - 1, 1)
    );

    return (
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Showing {(currentPage - 1) * pagination.pageSize + 1} to{' '}
          {Math.min(currentPage * pagination.pageSize, pagination.totalItems)} of{' '}
          {pagination.totalItems} results
        </div>
        <div className="flex items-center">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="mr-2.5 flex items-center h-10 justify-center rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] text-sm"
          >
            Previous
          </button>
          <div className="flex items-center gap-2">
            {currentPage > 3 && <span className="px-2">...</span>}
            {pagesAroundCurrent.map((page) => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-4 py-2 rounded ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 dark:text-gray-400"
                } flex w-10 items-center justify-center h-10 rounded-lg text-sm font-medium hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400`}
              >
                {page}
              </button>
            ))}
            {currentPage < totalPages - 2 && <span className="px-2">...</span>}
          </div>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="ml-2.5 flex items-center justify-center rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-gray-700 shadow-sm text-sm hover:bg-gray-50 h-10 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]"
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[1600px]">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Task Details
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Laptop & Owner
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Assignment
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Status
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Priority
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Hours
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Dates
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-5 py-8 text-center">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
                        Loading tasks...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : tasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="px-5 py-8 text-center text-gray-500">
                      No tasks found
                    </TableCell>
                  </TableRow>
                ) : (
                  tasks.map((task) => (
<TableRow
  key={task.id}
  className="
    transition-all duration-300 
    hover:bg-gray-100 dark:hover:bg-white/[0.03] 
    hover:border-blue-600 
    hover:shadow-lg hover:shadow-blue-200/40
    dark:hover:shadow-blue-900/40 
    hover:scale-[1.01] 
    border border-transparent 
    cursor-pointer
  "
>

                      <TableCell className="px-5 py-4">
                        <div className="max-w-xs">
                          <div className="font-medium text-gray-900 dark:text-white text-sm">
                            {task.title}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                            {task.description}
                          </div>
                          {task.progress_notes && (
                            <div className="text-xs text-blue-600 dark:text-blue-400 truncate mt-1">
                              Progress: {task.progress_notes}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center">
                          <Laptop className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm text-gray-900 dark:text-white font-medium">
                              {task.laptop_details.brand} {task.laptop_details.model}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {task.laptop_details.name}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                              Owner: {task.laptop_details.owner_name}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div>
                          <div className="flex items-center mb-1">
                            <User className="w-3 h-3 text-gray-400 mr-1" />
                            <div className="text-sm text-gray-900 dark:text-white">
                              {task.assigned_to_details.full_name || `${task.assigned_to_details.first_name} ${task.assigned_to_details.last_name}`}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {task.assigned_to_details.email}
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            Created by: {task.created_by_details.full_name || `${task.created_by_details.first_name} ${task.created_by_details.last_name}`}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <select
                          value={task.status}
                          onChange={(e) => onStatusUpdate(task.id, e.target.value)}
                          className="text-xs px-2 py-1 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="on_hold">On Hold</option>
                        </select>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <Badge
                          size="sm"
                          color={getPriorityBadgeColor(task.priority)}
                        >
                          {task.priority}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3 text-sm">
                        <div>
                          <div className="flex items-center text-gray-900 dark:text-white">
                            <Clock className="w-3 h-3 mr-1" />
                            Est: {formatHours(task.estimated_hours)}
                          </div>
                          {task.actual_hours && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Actual: {formatHours(task.actual_hours)}
                            </div>
                          )}
                          {task.estimated_hours && task.actual_hours && (
                            <div className={`text-xs mt-1 ${
                              parseFloat(task.actual_hours) > parseFloat(task.estimated_hours) 
                                ? 'text-red-600 dark:text-red-400' 
                                : 'text-green-600 dark:text-green-400'
                            }`}>
                              {parseFloat(task.actual_hours) > parseFloat(task.estimated_hours) ? 'Over' : 'Under'} estimate
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3 text-xs">
                        <div>
                          <div className="text-gray-900 dark:text-white">
                            Assigned: {formatDate(task.date_assigned)}
                          </div>
                          {task.due_date && (
                            <div className={`mt-1 ${
                              isOverdue(task.due_date) 
                                ? 'text-red-600 dark:text-red-400 font-medium' 
                                : 'text-gray-500 dark:text-gray-400'
                            }`}>
                              Due: {formatDateTime(task.due_date)}
                              {isOverdue(task.due_date) && ' (Overdue)'}
                            </div>
                          )}
                          {task.started_at && (
                            <div className="text-blue-600 dark:text-blue-400 mt-1">
                              Started: {formatDateTime(task.started_at)}
                            </div>
                          )}
                          {task.completed_at && (
                            <div className="text-green-600 dark:text-green-400 mt-1">
                              Completed: {formatDateTime(task.completed_at)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => onEdit(task)}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteDialog(task.id)}
                            className="p-1 text-gray-400 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        
        {/* Pagination */}
        {tasks.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <Pagination />
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-[100000] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setShowDeleteDialog(null)}
            />

            <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-lg dark:bg-gray-800">
              <div className="flex items-center mb-4">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full dark:bg-red-900/20">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Delete Task
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Are you sure you want to delete this task? This action cannot be undone.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setShowDeleteDialog(null)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteConfirm(showDeleteDialog)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TaskTable;