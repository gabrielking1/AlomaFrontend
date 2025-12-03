"use client";
import { ApexOptions } from "apexcharts";
import dynamic from "next/dynamic";
import { MoreDotIcon } from "@/icons";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { useState } from "react";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { useGetRepairTrendsQuery } from "@/store/api/repairApi";

// Dynamically import ApexCharts
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export default function RepairTrendsChart() {
  const [isOpen, setIsOpen] = useState(false);
  const [timeframe, setTimeframe] = useState<"monthly" | "weekly" | "daily">("monthly");

  // Fetch repair trends from API
  const { data: trends, isLoading, error } = useGetRepairTrendsQuery({ timeframe });

  // Transform API response into chart categories + series
  const categories =
    trends?.map((t) =>
      new Date(t.period).toLocaleDateString("en-US", {
        month: timeframe === "monthly" ? "short" : undefined,
        day: timeframe === "daily" ? "numeric" : undefined,
        year: timeframe === "monthly" ? "numeric" : undefined,
        weekday: timeframe === "weekly" ? "short" : undefined,
      })
    ) || [];

  const series = [
    {
      name: "Repairs Completed",
      data: trends?.map((t) => t.count) || [],
    },
  ];

  const options: ApexOptions = {
    colors: ["#10B981"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      type: "bar",
      height: 200,
      toolbar: { show: false },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        borderRadius: 6,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: "#6B7280", fontSize: "12px" } },
    },
    yaxis: {
      title: {
        text: "Repairs Completed",
        style: { color: "#6B7280", fontSize: "12px" },
      },
      labels: {
        style: { colors: "#6B7280", fontSize: "12px" },
        formatter: (val: number) => Math.round(val).toString(),
      },
      min: 0,
    },
    grid: {
      borderColor: "#E5E7EB",
      strokeDashArray: 2,
      yaxis: { lines: { show: true } },
      xaxis: { lines: { show: false } },
    },
    fill: {
      opacity: 1,
      colors: ["#10B981"],
      type: "gradient",
      gradient: {
        shade: "light",
        type: "vertical",
        shadeIntensity: 0.3,
        gradientToColors: ["#059669"],
        inverseColors: false,
        opacityFrom: 0.9,
        opacityTo: 0.7,
        stops: [0, 100],
      },
    },
    tooltip: {
      theme: "light",
      y: { formatter: (val: number) => `${val} repairs` },
      style: { fontSize: "12px" },
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: { height: 180 },
          plotOptions: { bar: { columnWidth: "70%" } },
        },
      },
    ],
  };

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }

  function switchTo(view: "monthly" | "weekly" | "daily") {
    setTimeframe(view);
    closeDropdown();
  }

  // Calculate summary stats
  const totalRepairs = series[0].data.reduce((sum, val) => sum + (val as number), 0);
  const avgRepairs = series[0].data.length > 0 ? Math.round(totalRepairs / series[0].data.length) : 0;
  const maxRepairs = series[0].data.length > 0 ? Math.max(...(series[0].data as number[])) : 0;

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
        <div className="text-center text-red-500">
          <p>Error loading repair trends data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Repair Trends</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} repair completion overview
          </p>
        </div>

        <div className="relative inline-block">
          <button
            onClick={toggleDropdown}
            className="dropdown-toggle p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
          >
            <MoreDotIcon className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
          </button>
          <Dropdown isOpen={isOpen} onClose={closeDropdown} className="w-40 p-2">
            <DropdownItem
              onItemClick={() => switchTo("monthly")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Monthly View
            </DropdownItem>
            <DropdownItem
              onItemClick={() => switchTo("weekly")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Weekly View
            </DropdownItem>
            <DropdownItem
              onItemClick={() => switchTo("daily")}
              className="flex w-full font-normal text-left text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-300"
            >
              Daily View
            </DropdownItem>
          </Dropdown>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="-ml-5 min-w-[650px] xl:min-w-full pl-2">
          <ReactApexChart options={options} series={series} type="bar" height={200} />
        </div>
      </div>

      {/* Statistics Summary */}
      <div className="grid grid-cols-3 gap-4 mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total</p>
          <p className="text-lg font-semibold text-gray-800 dark:text-white/90">{totalRepairs}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Average</p>
          <p className="text-lg font-semibold text-gray-800 dark:text-white/90">{avgRepairs}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Peak</p>
          <p className="text-lg font-semibold text-gray-800 dark:text-white/90">{maxRepairs}</p>
        </div>
      </div>
    </div>
  );
}
