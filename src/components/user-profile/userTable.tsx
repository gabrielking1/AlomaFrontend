import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { Edit, Trash2, AlertCircle, User as UserIcon } from "lucide-react";
import { UserItem } from "./userManagement";
import { toast } from "react-toastify";

interface UserTableProps {
  users: UserItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
  };
  isLoading: boolean;
  selectedUsers: number[];
  onSelectUser: (userId: number, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onEdit: (user: UserItem) => void;
  onDelete: (userId: number) => void;
  onPageChange: (page: number) => void;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  pagination,
  isLoading,
  selectedUsers,
  onSelectUser,
  onSelectAll,
  onEdit,
  onDelete,
  onPageChange
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'manager': return 'warning';
      case 'engineer': return 'primary';
      case 'secretary': return 'info';
      case 'technician': return 'success';
      default: return 'secondary';
    }
  };

  const getStatusBadgeColor = (isActive: boolean) => {
    return isActive ? 'success' : 'error';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatRole = (role: string) => {
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const handleDeleteConfirm = (userId: number) => {
    onDelete(userId);
    toast.success('User deleted successfully');
    setShowDeleteDialog(null);
  };

  const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSelectAll(e.target.checked);
  };

  const handleSelectUserChange = (userId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    onSelectUser(userId, e.target.checked);
  };

  const isAllSelected = users.length > 0 && selectedUsers.length === users.length;
  const isIndeterminate = selectedUsers.length > 0 && selectedUsers.length < users.length;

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
          <div className="min-w-[1200px]">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      ref={(input) => {
                        if (input) input.indeterminate = isIndeterminate;
                      }}
                      onChange={handleSelectAllChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    User Info
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Contact
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Role
                  </TableCell>
                  <TableCell className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                    Status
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
                    <TableCell colSpan={7} className="px-5 py-8 text-center">
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="px-5 py-8 text-center text-gray-500">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id} className="hover:bg-gray-100 dark:hover:bg-white/[0.03] hover:border-blue-600">
                      <TableCell className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user.id)}
                          onChange={(e) => handleSelectUserChange(user.id, e)}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </TableCell>
                      
                      <TableCell className="px-5 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={`${user.first_name} ${user.last_name}`}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <UserIcon className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white text-sm">
                              {user.first_name} {user.last_name}
                            </div>
                            <div className="text-gray-500 dark:text-gray-400 text-xs">
                              ID: {user.employee_id}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div>
                          <div className="text-sm text-gray-900 dark:text-white">
                            {user.email}
                          </div>
                          {user.phone_number && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {user.phone_number}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div className="space-y-1">
                          <Badge
                            size="sm"
                            color={getRoleBadgeColor(user.role)}
                          >
                            {formatRole(user.role)}
                          </Badge>
                          {user.is_staff && (
                            <div className="text-xs text-blue-600 dark:text-blue-400">
                              Staff
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <Badge
                          size="sm"
                          color={getStatusBadgeColor(user.is_active)}
                        >
                          {user.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3 text-xs">
                        <div>
                          <div className="text-gray-900 dark:text-white">
                            Joined: {formatDate(user.date_joined)}
                          </div>
                          {user.hire_date && (
                            <div className="text-gray-500 dark:text-gray-400">
                              Hired: {formatDate(user.hire_date)}
                            </div>
                          )}
                          {user.last_login && (
                            <div className="text-green-600 dark:text-green-400">
                              Last: {formatDate(user.last_login)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-4 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => onEdit(user)}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors duration-200 hover:bg-blue-50/50 dark:hover:bg-blue-500/10 rounded"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteDialog(user.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors duration-200 hover:bg-red-50/50 dark:hover:bg-red-500/10 rounded"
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
        {users.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
            <Pagination />
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog with Glass Effect */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-[100000] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Glass effect backdrop */}
            <div
              className="fixed inset-0 backdrop-blur-md bg-black/20 dark:bg-black/40 transition-all duration-300 ease-in-out"
              onClick={() => setShowDeleteDialog(null)}
              style={{
                backdropFilter: 'blur(8px) saturate(1.2)',
                WebkitBackdropFilter: 'blur(8px) saturate(1.2)'
              }}
            />

            {/* Modal content with enhanced glass effect */}
            <div className="
              inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left 
              align-middle transition-all transform duration-300 ease-in-out
              bg-white/95 dark:bg-gray-800/95 
              backdrop-blur-xl
              shadow-2xl shadow-black/25 dark:shadow-black/60 
              rounded-2xl border border-white/20 dark:border-white/10
              hover:scale-[1.02]
            " style={{
              backdropFilter: 'blur(16px) saturate(1.5)',
              WebkitBackdropFilter: 'blur(16px) saturate(1.5)'
            }}>
              <div className="flex items-center mb-4">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100/70 dark:bg-red-900/30 backdrop-blur-sm rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Delete User
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Are you sure you want to delete this user? This action cannot be undone.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setShowDeleteDialog(null)}
                    className="px-4 py-2 text-gray-700 bg-gray-100/70 backdrop-blur-sm rounded-lg hover:bg-gray-200/70 dark:bg-gray-700/70 dark:text-gray-300 dark:hover:bg-gray-600/70 transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDeleteConfirm(showDeleteDialog)}
                    className="px-4 py-2 bg-red-600/90 backdrop-blur-sm text-white rounded-lg hover:bg-red-700/90 transition-all duration-200 hover:scale-105"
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

export default UserTable;