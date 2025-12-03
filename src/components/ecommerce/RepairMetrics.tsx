"use client";
import React from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon } from "@/icons";
import { useGetRepairsQuery, useGetStatisticsQuery } from "@/store/api/repairApi";
import { useGetTaskStatisticsQuery } from "@/store/api/taskApi";
import { useGetUserStatisticsQuery } from "@/store/api/userAPi";

// Icons for the repair system
const LaptopIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3 15V7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V15M3 15L2 17C1.44772 17 1 17.4477 1 18C1 18.5523 1.44772 19 2 19H22C22.5523 19 23 18.5523 23 18C23 17.4477 22.5523 17 22 17L21 15M3 15H21"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TaskIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const EmployeeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7ZM23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ToolIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M14.7 6.3C14.7 6.3 16.3 8.1 18.7 10.5C21.1 12.9 22.9 14.5 22.9 14.5L18.5 18.9C18.5 18.9 16.9 17.1 14.5 14.7C12.1 12.3 10.3 10.7 10.3 10.7L14.7 6.3Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.2 12.8L1.8 20.2C1.4 20.6 1.4 21.2 1.8 21.6C2.2 22 2.8 22 3.2 21.6L10.6 14.2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15.5 7L17 8.5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const RepairMetrics = () => {
  // Fetch statistics from APIs
  const { data: repairStats } = useGetStatisticsQuery();
  const { data: taskStats } = useGetTaskStatisticsQuery();
  const { data: userStats } = useGetUserStatisticsQuery({});

  // Calculate employee count (excluding admins)
  const employeeCount = userStats ? 
    userStats.total - userStats.admin : 0;

  // Calculate active tasks percentage change (mock data for now)
  const activeTasksChange = 15.3; // This would come from comparing current vs previous period
  const completedRepairsChange = 8.7;
  const employeeUtilizationChange = -2.1;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2 md:gap-6">
      {/* Pending Repairs */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-xl dark:bg-orange-900/20">
          <LaptopIcon className="text-orange-600 size-6 dark:text-orange-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Pending Repairs
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {repairStats?.pending || 0}
            </h4>
          </div>
          <Badge color="warning">
            {repairStats?.pending && repairStats.total > 0 ? 
              `${((repairStats.pending / repairStats.total) * 100).toFixed(1)}%` : '0%'
            }
          </Badge>
        </div>
      </div>

      {/* Active Tasks */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl dark:bg-blue-900/20">
          <TaskIcon className="text-blue-600 size-6 dark:text-blue-400" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Active Tasks
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {taskStats?.in_progress || 0}
            </h4>
          </div>

          <Badge color="success">
            <ArrowUpIcon />
            {activeTasksChange}%
          </Badge>
        </div>
      </div>

      {/* Active Employees */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl dark:bg-green-900/20">
          <EmployeeIcon className="text-green-600 size-6 dark:text-green-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Active Employees
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {userStats?.active - (userStats?.admin || 0) || 0}
            </h4>
          </div>
          <Badge color="error">
            <ArrowDownIcon className="text-error-500" />
            {Math.abs(employeeUtilizationChange)}%
          </Badge>
        </div>
      </div>

      {/* Completed Repairs */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-xl dark:bg-purple-900/20">
          <ToolIcon className="text-purple-600 size-6 dark:text-purple-400" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Completed This Month
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {repairStats?.completed || 0}
            </h4>
          </div>
          <Badge color="success">
            <ArrowUpIcon />
            {completedRepairsChange}%
          </Badge>
        </div>
      </div>
    </div>
  );
};