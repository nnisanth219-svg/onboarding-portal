'use client';

import { Card } from '@/components/ui';
import { cardButtonClasses } from '@/modules/settings/utils/card-link';

const sections = [
  {
    title: 'Company Profile',
    anchor: 'company-profile',
    description: 'Workspace branding and primary HR contact',
    fields: ['Company name', 'Tagline', 'Office location', 'HR contact email'],
  },
  {
    title: 'Notifications',
    anchor: 'notifications',
    description: 'Email and in-app alerts for onboarding activity',
    fields: ['Task reminders', 'Document approvals', 'Weekly digest'],
  },
];

function scrollToSection(anchorId: string) {
  const el = document.getElementById(anchorId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export function SettingsPanels() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {sections.map((section) => (
        <Card key={section.title} padding="md" className="space-y-4">
          <div>
            <p className="text-lg font-semibold text-foreground">{section.title}</p>
            <p className="text-sm text-muted">{section.description}</p>
          </div>
          <div className="space-y-3 text-sm text-foreground">
            {section.fields.map((field) => (
              <div key={field} className="rounded-xl border border-border bg-hover/50 px-3 py-2.5 text-foreground">
                {field}
              </div>
            ))}
          </div>
          <button type="button" onClick={() => scrollToSection(section.anchor)} className={cardButtonClasses}>
            Manage
          </button>
        </Card>
      ))}
    </div>
  );
}
