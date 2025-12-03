"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { MoreDotIcon } from "@/icons";
import { useState } from "react";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useGetStatisticsQuery } from "@/store/api/repairApi";
import { useGetTaskStatisticsQuery } from "@/store/api/taskApi";

// Dynamically import the ReactApexChart component
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function RepairWorkloadChart() {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'repairs' | 'tasks'>('repairs');

  // Fetch data from APIs
  const { data: repairStats } = useGetStatisticsQuery();
  const { data: taskStats } = useGetTaskStatisticsQuery();

  // Calculate completion percentage based on view mode
  const getCompletionData = () => {
    if (viewMode === 'repairs' && repairStats) {
      const total = repairStats.total || 1;
      const completed = repairStats.completed || 0;
      const percentage = Math.round((completed / total) * 100);
      return {
        percentage,
        completed,
        total,
        type: 'Repairs'
      };
    } else if (viewMode === 'tasks' && taskStats) {
      const total = taskStats.total || 1;
      const completed = taskStats.completed || 0;
      const percentage = Math.round((completed / total) * 100);
      return {
        percentage,
        completed,
        total,
        type: 'Tasks'
      };
    }
    return {
      percentage: 0,
      completed: 0,
      total: 0,
      type: 'Repairs'
    };
  };

  const completionData = getCompletionData();
  const series = [completionData.percentage];

  const options: ApexOptions = {
    colors: ["#10B981"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "radialBar",
      height: 330,
      sparkline: {
        enabled: true,
      },
    },
    plotOptions: {
      radialBar: {
        startAngle: -85,
        endAngle: 85,
        hollow: {
          size: "80%",
        },
        track: {
          background: "#E5E7EB",
          strokeWidth: "100%",
          margin: 5,
        },
        dataLabels: {
          name: {
            show: false,
          },
          value: {
            fontSize: "36px",
            fontWeight: "600",
            offsetY: -40,
            color: "#1F2937",
            formatter: function (val) {
              return val + "%";
            },
          },
        },
      },
    },
    fill: {
      type: "solid",
      colors: ["#10B981"],
    },
    stroke: {
      lineCap: "round",
    },
    labels: ["Progress"],
  };

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  function switchToRepairs() {
    setViewMode('repairs');
    closeDropdown();
  }

  function switchToTasks() {
    setViewMode('tasks');
    closeDropdown();
  }

  // Calculate trend indicator
  const getTrendColor = () => {
    if (completionData.percentage >= 80) return "success";
    if (completionData.percentage >= 60) return "warning";
    return "error";
  };

  const getTrendText = () => {
    if (completionData.percentage >= 80) return "Excellent Progress";
    if (completionData.percentage >= 60) return "Good Progress";
    if (completionData.percentage >= 40) return "Moderate Progress";
    return "Needs Attention";
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="px-5 pt-5 bg-white shadow-default rounded-2xl pb-11 dark:bg-gray-900 sm:px-6 sm:pt-6">
        <div className="flex justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              {completionData.type} Workload
            </h3>
            <p className="mt-1 font-normal text-gray-500 text-theme-sm dark:text-gray-400">
              Current completion progress for {completionData.type.toLowerCase()}
            </p>
          </div>
          <div className="relative inline-block">
            <button onClick={toggleDropdown} className="dropdown-toggle">
              <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
            </button>
            <Dropdown
              isOpen={isOpen}
              onClose={closeDropdown}
              className="w-40 p-2"
            >
              <DropdownItem
                onItemClick={switchToRepairs}
                className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
              >
                View Repairs
              </DropdownItem>
              <DropdownItem
                onItemClick={switchToTasks}
                className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
              >
                View Tasks
              </DropdownItem>
            </Dropdown>
          </div>
        </div>
        <div className="relative">
          <div className="max-h-[330px]">
            <ReactApexChart
              options={options}
              series={series}
              type="radialBar"
              height={330}
            />
          </div>

          <span className={`absolute left-1/2 top-full -translate-x-1/2 -translate-y-[95%] rounded-full px-3 py-1 text-xs font-medium
            ${getTrendColor() === 'success' ? 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500' :
              getTrendColor() === 'warning' ? 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500' :
              'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500'}`}>
            {getTrendText()}
          </span>
        </div>
        <p className="mx-auto mt-10 w-full max-w-[380px] text-center text-sm text-gray-500 sm:text-base">
          {completionData.completed} out of {completionData.total} {completionData.type.toLowerCase()} completed. 
          {completionData.percentage >= 80 ? ' Keep up the excellent work!' : 
           completionData.percentage >= 60 ? ' Good progress, stay focused!' : 
           ' Consider reallocating resources to improve efficiency.'}
        </p>
      </div>

      <div className="flex items-center justify-center gap-5 px-6 py-3.5 sm:gap-8 sm:py-5">
        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Completed
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {completionData.completed}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M7.60141 2.33683C7.73885 2.18084 7.9401 2.08243 8.16435 2.08243C8.16475 2.08243 8.16516 2.08243 8.16556 2.08243C8.35773 2.08219 8.54998 2.15535 8.69664 2.30191L12.6968 6.29924C12.9898 6.59203 12.9899 7.0669 12.6971 7.3599C12.4044 7.6529 11.9295 7.65306 11.6365 7.36027L8.91435 4.64004L8.91435 13.5C8.91435 13.9142 8.57856 14.25 8.16435 14.25C7.75013 14.25 7.41435 13.9142 7.41435 13.5L7.41435 4.64442L4.69679 7.36025C4.4038 7.65305 3.92893 7.6529 3.63613 7.35992C3.34333 7.06693 3.34348 6.59206 3.63646 6.29926L7.60141 2.33683Z"
                fill="#039855"
              />
            </svg>
          </p>
        </div>

        <div className="w-px bg-gray-200 h-7 dark:bg-gray-800"></div>

        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            In Progress
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {viewMode === 'repairs' ? repairStats?.in_progress || 0 : taskStats?.in_progress || 0}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2ZM8 12.5C5.51472 12.5 3.5 10.4853 3.5 8C3.5 5.51472 5.51472 3.5 8 3.5C10.4853 3.5 12.5 5.51472 12.5 8C12.5 10.4853 10.4853 12.5 8 12.5Z"
                fill="#F59E0B"
              />
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M8 4.5C8.27614 4.5 8.5 4.72386 8.5 5V8C8.5 8.27614 8.27614 8.5 8 8.5C7.72386 8.5 7.5 8.27614 7.5 8V5C7.5 4.72386 7.72386 4.5 8 4.5Z"
                fill="#F59E0B"
              />
            </svg>
          </p>
        </div>

        <div className="w-px bg-gray-200 h-7 dark:bg-gray-800"></div>

        <div>
          <p className="mb-1 text-center text-gray-500 text-theme-xs dark:text-gray-400 sm:text-sm">
            Total
          </p>
          <p className="flex items-center justify-center gap-1 text-base font-semibold text-gray-800 dark:text-white/90 sm:text-lg">
            {completionData.total}
          </p>
        </div>
      </div>
    </div>
  );
}