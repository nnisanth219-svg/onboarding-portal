import { PageHero } from '@/components/app/page-hero';
import { DashboardLayout } from '@/layouts/dashboard-layout';
import { SettingsForm } from '@/modules/settings/forms/settings-form';
import { NotificationSettings } from '@/modules/settings/sections/notifications';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <PageHero
        eyebrow="Workspace"
        title="Settings"
        subtitle="Manage your company profile and notification preferences"
      />

      <div className="space-y-8">
        <section id="company-profile" className="scroll-mt-24">
          <SettingsForm />
        </section>

        <section id="notifications" className="scroll-mt-24">
          <NotificationSettings />
        </section>
      </div>
    </DashboardLayout>
  );
}
