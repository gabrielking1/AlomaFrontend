import TaskManagement from '@/components/tasks/taskManagement';
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
export default function Tasks() {
  return (
    <div>
      <PageBreadcrumb pageTitle="Tasks" />
      <div className="space-y-6">
        <ComponentCard title="Tasks">
          <TaskManagement />
        </ComponentCard>
      </div>
    </div>
  );
}