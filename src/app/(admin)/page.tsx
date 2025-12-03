import type { Metadata } from "next";
import { EcommerceMetrics } from "@/components/ecommerce/EcommerceMetrics";
import React from "react";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import MonthlySalesChart from "@/components/ecommerce/MonthlySalesChart";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import RecentOrders from "@/components/ecommerce/RecentOrders";
import DemographicCard from "@/components/ecommerce/DemographicCard";
import { RepairMetrics } from "@/components/ecommerce/RepairMetrics";
import RepairWorkloadChart from "@/components/ecommerce/RepairWorkloadChart";
import RepairTrendsChart from "@/components/ecommerce/RepairTrendsChart";
import RecentRepairs from "@/components/ecommerce/RecentRepairs";

export const metadata: Metadata = {
  title:
"Alomas Repair Dashboard",  description: "This is Alomas Repair Dashboard",
};

export default function Ecommerce() {
  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 space-y-6 xl:col-span-7">
        <RepairMetrics />

      </div>

      <div className="col-span-12 xl:col-span-5">
        <RepairWorkloadChart />
      </div>

      <div className="col-span-12">
        <RepairTrendsChart />
      </div>

      {/* <div className="col-span-12 xl:col-span-5">
        <DemographicCard />
      </div> */}

      <div className="col-span-12 xl:col-span-12">
        <RecentRepairs />
      </div>
    </div>
  );
}
