import { DashboardLayout } from '@/layouts/dashboard-layout';
import { NotificationsPage } from '@/modules/notifications/components/notifications-page';

export default function NotificationsRoutePage() {
  return (
    <DashboardLayout>
      <NotificationsPage />
    </DashboardLayout>
  );
}
