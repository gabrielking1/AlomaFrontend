import RepairManagement from "@/components/repairs/repairManagement";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";

import React from "react";

export default function Repairs() {

  return (
    <div>
      <PageBreadcrumb pageTitle="Repairs" />
      <div className="space-y-6">
        <ComponentCard title="Repairs">
          <RepairManagement />
        </ComponentCard>
      </div>
    </div>
  );
}