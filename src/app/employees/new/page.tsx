import { PageHero } from '@/components/app/page-hero';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { EmployeeForm } from '@/modules/employees/forms/employee-form';

export default function NewEmployeePage() {
  return (
    <DashboardLayout>
      <PageHero
        eyebrow="People"
        title="Add employee"
        subtitle="Create a new hire record and start their onboarding journey"
        breadcrumbs={[{ label: 'Employees', href: '/employees' }, { label: 'Add employee' }]}
      />
      <EmployeeForm mode="create" />
    </DashboardLayout>
  );
}
