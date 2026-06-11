import { PageHero } from '@/components/app/page-hero';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { EmployeeForm } from '@/modules/employees/forms/employee-form';

type Props = { params: Promise<{ id: string }> };

export default async function EditEmployeePage({ params }: Props) {
  const { id } = await params;
  return (
    <DashboardLayout>
      <PageHero
        eyebrow="People"
        title="Edit employee"
        subtitle="Update hire details, department, and onboarding status"
        breadcrumbs={[
          { label: 'Employees', href: '/employees' },
          { label: 'Profile', href: `/employees/${id}` },
          { label: 'Edit' },
        ]}
      />
      <EmployeeForm mode="edit" employeeId={id} />
    </DashboardLayout>
  );
}
