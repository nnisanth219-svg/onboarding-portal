import { DashboardLayout } from '@/layouts/dashboard-layout';
import { TaskDetailPage } from '@/modules/tasks/components/task-detail-page';

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return (
    <DashboardLayout>
      <TaskDetailPage id={id} />
    </DashboardLayout>
  );
}
