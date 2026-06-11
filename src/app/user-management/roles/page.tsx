import { DashboardLayout } from '@/layouts/dashboard-layout';
import { RolesPermissionsPage } from '@/modules/user-management/components/roles-permissions-page';

export default function Page() {
  return (
    <DashboardLayout>
      <RolesPermissionsPage />
    </DashboardLayout>
  );
}
