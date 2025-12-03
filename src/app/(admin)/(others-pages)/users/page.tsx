import UserManagement from "@/components/user-profile/userManagement";
import ComponentCard from "@/components/common/ComponentCard";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
export default function UsersPage() {
    return (
        <div>
            <PageBreadcrumb pageTitle="Users" />
            <div className="space-y-6">
                <ComponentCard title="User Management">
                    <UserManagement />
                </ComponentCard>
            </div>
        </div>
    );
}