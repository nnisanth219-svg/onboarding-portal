import { DashboardLayout } from '@/layouts/dashboard-layout';
import { ReportsPage } from '@/modules/reports/components/reports-page';

export default function Page() {
  return (
    <DashboardLayout>
      <ReportsPage />
    </DashboardLayout>
  );
}
