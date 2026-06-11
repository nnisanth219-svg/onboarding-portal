import { Suspense } from 'react';

import { AppLoader } from '@/components/ui';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { TasksPage } from '@/modules/tasks/components/tasks-page';

export default function Page() {
  return (
    <DashboardLayout>
      <Suspense fallback={<AppLoader variant="section" className="py-12" />}>
        <TasksPage />
      </Suspense>
    </DashboardLayout>
  );
}
