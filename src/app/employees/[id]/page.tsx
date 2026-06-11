import { DashboardLayout } from '@/layouts/dashboard-layout';
import { EmployeeProfilePage } from '@/modules/employees/components/employee-profile-page';

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return (
    <DashboardLayout>
      <EmployeeProfilePage id={id} />
    </DashboardLayout>
  );
}
