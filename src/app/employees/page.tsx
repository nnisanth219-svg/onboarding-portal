import { DashboardLayout } from '@/layouts/dashboard-layout';
import { EmployeesPage } from '@/modules/employees/components/employees-page';

export default function Page() {
  return (
    <DashboardLayout>
      <EmployeesPage />
    </DashboardLayout>
  );
}
