import { Suspense } from 'react';

import { PageHero } from '@/components/app/page-hero';
import { AppLoader } from '@/components/ui';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { TaskForm } from '@/modules/tasks/forms/task-form';

export default function NewTaskPage() {
  return (
    <DashboardLayout>
      <PageHero
        eyebrow="Onboarding"
        title="Create task"
        subtitle="Assign onboarding work to a team member with due date and priority"
        breadcrumbs={[{ label: 'Onboarding Tasks', href: '/tasks' }, { label: 'Create task' }]}
      />
      <Suspense fallback={<AppLoader variant="section" className="py-12" />}>
        <TaskForm />
      </Suspense>
    </DashboardLayout>
  );
}
