"use client";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { useGetRepairsQuery } from "@/store/api/repairApi";
import { Laptop, Calendar, User, AlertCircle } from "lucide-react";

export default function RecentRepairs() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  // Fetch recent repairs from API
  const { data: repairsResponse, isLoading, error } = useGetRepairsQuery({
    page: 1,
    page_size: 10,
    ordering: '-date_received', // Most recent first
    ...(statusFilter && { status: statusFilter })
  });

  const repairs = repairsResponse?.results || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "success";
      case "in_progress":
        return "warning";
      case "pending":
        return "info";
      case "not_assigned":
        return "error";
      default:
        return "gray";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 dark:text-red-400";
      case "medium":
        return "text-yellow-600 dark:text-yellow-400";
      case "low":
        return "text-green-600 dark:text-green-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
        <div className="text-center text-red-500 py-8">
          <AlertCircle className="mx-auto h-12 w-12 mb-2" />
          <p>Error loading recent repairs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <Laptop className="h-5 w-5" />
            Recent Repairs
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Latest laptop repairs in your system
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:focus:border-blue-400 dark:focus:ring-blue-400"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="not_assigned">Not Assigned</option>
          </select>
          
          <button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200 dark:focus:border-blue-400 dark:focus:ring-blue-400 transition-colors duration-200">
            View All
          </button>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Laptop Details
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Owner
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Issue
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Priority
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Status
              </TableCell>
              <TableCell
                isHeader
                className="py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400"
              >
                Date Received
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {repairs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <Laptop className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No repairs found</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      {statusFilter ? `No repairs with status "${statusFilter}"` : 'No recent repairs to display'}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              repairs.map((repair) => (
                <TableRow key={repair.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150">
                  <TableCell className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                        <Laptop className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm dark:text-white/90">
                          {repair.name}
                        </p>
                        <p className="text-gray-500 text-xs dark:text-gray-400">
                          {repair.brand} {repair.model}
                        </p>
                        {repair.serial_number && (
                          <p className="text-gray-400 text-xs dark:text-gray-500">
                            S/N: {repair.serial_number}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-800 text-sm dark:text-white/90">
                          {repair.owner_name}
                        </p>
                        {repair.owner_email && (
                          <p className="text-gray-500 text-xs dark:text-gray-400">
                            {repair.owner_email}
                          </p>
                        )}
                        {repair.owner_phone && (
                          <p className="text-gray-500 text-xs dark:text-gray-400">
                            {repair.owner_phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="max-w-xs">
                      <p className="text-gray-800 text-sm dark:text-white/90 line-clamp-2">
                        {repair.issue_description}
                      </p>
                     {repair.estimated_cost != null && !isNaN(Number(repair.estimated_cost)) && (
  <p className="text-green-600 dark:text-green-400 text-xs mt-1 font-medium">
    Est. {new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(repair.estimated_cost))}
  </p>
)}

                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        repair.priority === 'high' ? 'bg-red-500' :
                        repair.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}></div>
                      <span className={`text-xs font-medium capitalize ${getPriorityColor(repair.priority)}`}>
                        {repair.priority}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-4">
                    <Badge
                      size="sm"
                      color={getStatusColor(repair.status)}
                    >
                      {repair.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                  </TableCell>

                  <TableCell className="py-4">
                    <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                      <Calendar className="h-3 w-3" />
                      <span className="text-xs">
                        {formatDate(repair.date_received)}
                      </span>
                    </div>
                    {repair.expected_completion && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        Due: {formatDate(repair.expected_completion)}
                      </p>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Quick Actions Footer */}
      {repairs.length > 0 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {repairs.length} of {repairsResponse?.count || 0} repairs
          </p>
          <div className="flex items-center gap-2">
            <button className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors duration-200">
              View All Repairs
            </button>
            <span className="text-gray-300 dark:text-gray-600">|</span>
            <button className="text-sm text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 font-medium transition-colors duration-200">
              Export List
            </button>
          </div>
        </div>
      )}
    </div>
  );
}