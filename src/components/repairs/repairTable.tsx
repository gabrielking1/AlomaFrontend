import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Edit, Trash2, AlertCircle } from "lucide-react";
import { RepairItem } from "./repairManagement";
import { toast } from "react-toastify";

interface RepairTableProps {
  repairs: RepairItem[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
  };
  isLoading: boolean;
  onStatusUpdate: (repairId: number, newStatus: string) => void;
  onEdit: (repair: RepairItem) => void;
  onDelete: (repairId: number) => void;
  onPageChange: (page: number) => void;
}

const RepairTable: React.FC<RepairTableProps> = ({
  repairs,
  pagination,
  isLoading,
  onStatusUpdate,
  onEdit,
  onDelete,
  onPageChange
}) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);


  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number | undefined) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleDeleteConfirm = (repairId: number) => {
      onDelete(repairId);
      toast.success('Repair deleted successfully');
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
        <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">
          Showing {(currentPage - 1) * pagination.pageSize + 1} to{' '}
          {Math.min(currentPage * pagination.pageSize, pagination.totalItems)} of{' '}
          {pagination.totalItems} results
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center h-10 justify-center rounded-xl border border-gray-300/60 bg-white/80 dark:bg-gray-800/80 dark:border-gray-600/60 px-4 py-2.5 text-gray-700 dark:text-gray-300 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/60 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 backdrop-blur-sm text-sm font-medium"
          >
            Previous
          </button>
          <div className="flex items-center gap-1">
            {currentPage > 3 && <span className="px-3 py-2 text-gray-400 dark:text-gray-500">...</span>}
            {pagesAroundCurrent.map((page) => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`px-4 py-2 rounded-xl transition-all duration-200 font-medium ${
                  currentPage === page
                    ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30"
                    : "text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400"
                } flex w-10 items-center justify-center h-10 text-sm`}
              >
                {page}
              </button>
            ))}
            {currentPage < totalPages - 2 && <span className="px-3 py-2 text-gray-400 dark:text-gray-500">...</span>}
          </div>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center justify-center rounded-xl border border-gray-300/60 bg-white/80 dark:bg-gray-800/80 dark:border-gray-600/60 px-4 py-2.5 text-gray-700 dark:text-gray-300 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/60 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 backdrop-blur-sm text-sm font-medium h-10"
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
      <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-gradient-to-br from-white via-white to-gray-50/30 dark:border-white/[0.08] dark:bg-gradient-to-br dark:from-gray-900/95 dark:via-gray-800/90 dark:to-gray-900/95 shadow-2xl shadow-gray-200/20 dark:shadow-gray-900/40 backdrop-blur-sm">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[1400px]">
            <Table>
              <TableHeader className="border-b border-gray-200/40 dark:border-white/[0.08] bg-gradient-to-r from-gray-50/50 to-white/30 dark:from-gray-800/50 dark:to-gray-700/30">
                <TableRow className="hover:bg-transparent">
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Device & Owner
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Issue
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Status
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Priority
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Cost
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Dates
                  </TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-700 text-start text-sm dark:text-gray-300 tracking-wide">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-200/30 dark:divide-white/[0.06]">
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="relative">
                          <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 dark:border-blue-800"></div>
                          <div className="absolute inset-0 animate-spin rounded-full h-8 w-8 border-4 border-transparent border-t-blue-600"></div>
                        </div>
                        <div className="text-gray-600 dark:text-gray-300 font-medium">Loading repairs...</div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : repairs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center">
                          <AlertCircle className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <div className="text-gray-500 dark:text-gray-400 font-medium">No repairs found</div>
                        <div className="text-sm text-gray-400 dark:text-gray-500">Try adjusting your filters or add a new repair</div>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  repairs.map((repair) => (
                    <TableRow
                      key={repair.id}
                      className="
                        group transition-all duration-500 ease-out
                        hover:bg-gradient-to-r hover:from-blue-50/80 hover:to-indigo-50/60 dark:hover:from-blue-900/20 dark:hover:to-indigo-900/15
                        hover:shadow-xl hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5
                        hover:scale-[1.005] hover:-translate-y-0.5
                        border border-transparent hover:border-blue-200/50 dark:hover:border-blue-700/30
                        cursor-pointer backdrop-blur-sm
                        relative overflow-hidden
                      "
                    >
                      <TableCell className="px-6 py-5">
                        <div className="space-y-1">
                          <div className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-blue-900 dark:group-hover:text-blue-100 transition-colors duration-300">
                            {repair.brand} {repair.model}
                          </div>
                          <div className="text-gray-600 dark:text-gray-300 text-xs font-medium">
                            {repair.owner_name}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs">
                            {repair.owner_email}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5">
                        <div className="max-w-xs space-y-1">
                          <div className="text-sm text-gray-900 dark:text-white font-semibold group-hover:text-blue-900 dark:group-hover:text-blue-100 transition-colors duration-300">
                            {repair.name}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                            {repair.issue_description}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5">
                        <select
                          value={repair.status}
                          onChange={(e) => onStatusUpdate(repair.id, e.target.value)}
                          className="text-xs px-3 py-2 border border-gray-300/60 rounded-lg bg-white/80 dark:bg-gray-700/80 dark:border-gray-600/60 dark:text-white shadow-sm hover:shadow-md transition-all duration-200 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 backdrop-blur-sm"
                        >
                          <option value="not_assigned">Not Assigned</option>
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5">
                        <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 dark:from-blue-900/50 dark:to-blue-800/50 dark:text-blue-200 border border-blue-200/50 dark:border-blue-700/50">
                          {repair.priority}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5 text-sm">
                        <div className="space-y-1">
                          <div className="text-gray-900 dark:text-white font-semibold">
                            Est: {formatCurrency(repair.estimated_cost)}
                          </div>
                          {repair.actual_cost && (
                            <div className="text-green-600 dark:text-green-400 text-xs font-medium">
                              Act: {formatCurrency(repair.actual_cost)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5 text-xs">
                        <div className="space-y-1">
                          <div className="text-gray-900 dark:text-white font-medium">
                            Rec: {formatDate(repair.date_received)}
                          </div>
                          {repair.expected_completion && (
                            <div className="text-amber-600 dark:text-amber-400 font-medium">
                              Due: {formatDate(repair.expected_completion)}
                            </div>
                          )}
                          {repair.completed_date && (
                            <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Done: {formatDate(repair.completed_date)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell className="px-6 py-5">
                        <div className="flex gap-2">
                          <button
                            onClick={() => onEdit(repair)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 hover:scale-110"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setShowDeleteDialog(repair.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200 hover:scale-110"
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
        {repairs.length > 0 && (
          <div className="px-8 py-6 border-t border-gray-200/40 dark:border-gray-700/40 bg-gradient-to-r from-gray-50/30 to-white/20 dark:from-gray-800/30 dark:to-gray-700/20">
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
                  Delete Repair
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Are you sure you want to delete this repair? This action cannot be undone.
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

export default RepairTable;