import type { CreateDocumentInput } from '@/lib/validation/documents';
import type { CreateEmployeeInput } from '@/lib/validation/employees';
import type { CreateReportInput } from '@/lib/validation/reports';
import type { CreateTaskInput } from '@/lib/validation/tasks';
import type { CreateTeamMemberInput, UpdateAppSettingsInput } from '@/lib/validation/settings';

import { DEMO_USER } from './credentials';

export type DemoCodedRecord<T> = T & { code: string };

export const DEMO_SETTINGS: UpdateAppSettingsInput = {
  companyName: 'OnboardHub',
  tagline: 'Enterprise onboarding for modern HR teams.',
  homeCity: 'San Francisco',
  coordinatorEmail: DEMO_USER.email,
  theme: 'light',
  timezone: 'America/Los_Angeles',
  weeklyDigest: true,
  integrationNotes: 'Demo workspace with a small set of sample onboarding records.',
  notificationPrefs: [
    {
      label: 'Onboarding digest',
      detail: 'Daily summary of new hires and overdue tasks at 8:00 AM',
      channel: 'Email',
      enabled: true,
    },
    {
      label: 'Task reminders',
      detail: 'Alerts when onboarding tasks are due within 48 hours',
      channel: 'App',
      enabled: true,
    },
    {
      label: 'Document approvals',
      detail: 'Notify HR when a hire submits required paperwork',
      channel: 'Email',
      enabled: true,
    },
  ],
};

export const DEMO_TEAM: Array<CreateTeamMemberInput & { id: string }> = [
  { id: 'demo-taylor', name: 'Taylor Medina', role: 'HR Lead', status: 'Active' },
  { id: 'demo-jordan', name: 'Jordan Lee', role: 'People Operations', status: 'Active' },
  { id: 'demo-maya', name: 'Maya Reed', role: 'IT Coordinator', status: 'Active' },
];

export const DEMO_EMPLOYEES: DemoCodedRecord<CreateEmployeeInput>[] = [
  {
    code: 'EMP-201',
    name: 'Alex Rivera',
    email: 'alex.rivera@onboardhub.com',
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    startDate: '2026-06-10',
    manager: 'Taylor Medina',
    status: 'in_progress',
    notes: 'Remote-first hire. Laptop shipped; security training in progress.',
  },
  {
    code: 'EMP-189',
    name: 'Jordan Kim',
    email: 'jordan.kim@onboardhub.com',
    jobTitle: 'Product Designer',
    department: 'Design',
    startDate: '2026-06-18',
    manager: 'Taylor Medina',
    status: 'invited',
    notes: 'Offer accepted. Pending handbook signature.',
  },
  {
    code: 'EMP-176',
    name: 'Taylor Brooks',
    email: 'taylor.brooks@onboardhub.com',
    jobTitle: 'Account Executive',
    department: 'Sales',
    startDate: '2026-05-20',
    manager: 'Jordan Lee',
    status: 'completed',
    notes: 'Fully onboarded and cleared for customer-facing work.',
  },
];

export const DEMO_TASKS: DemoCodedRecord<CreateTaskInput>[] = [
  {
    code: 'TSK-101',
    title: 'Complete I-9 verification',
    description: 'Review government ID and employment eligibility documents with HR.',
    employeeId: '',
    employeeName: 'Alex Rivera',
    dueDate: '2026-06-12',
    priority: 'high',
    status: 'pending',
  },
  {
    code: 'TSK-102',
    title: 'IT equipment setup',
    description: 'Provision laptop, email account, SSO access, and security training.',
    employeeId: '',
    employeeName: 'Alex Rivera',
    dueDate: '2026-06-08',
    priority: 'medium',
    status: 'in_progress',
  },
  {
    code: 'TSK-103',
    title: 'Sign employee handbook',
    description: 'Acknowledge company policies, code of conduct, and PTO guidelines.',
    employeeId: '',
    employeeName: 'Jordan Kim',
    dueDate: '2026-06-20',
    priority: 'medium',
    status: 'pending',
  },
];

export const DEMO_DOCUMENTS: DemoCodedRecord<CreateDocumentInput>[] = [
  {
    code: 'DOC-401',
    title: 'Employee Handbook Acknowledgment',
    type: 'employee_handbook',
    employeeId: '',
    employeeName: 'Alex Rivera',
    status: 'required',
    notes: 'Must be acknowledged before day 5 of employment.',
  },
  {
    code: 'DOC-402',
    title: 'Federal W-4 Tax Withholding',
    type: 'tax_withholding',
    employeeId: '',
    employeeName: 'Alex Rivera',
    status: 'submitted',
    notes: 'Submitted via payroll portal; pending HR review.',
  },
  {
    code: 'DOC-403',
    title: 'Signed Offer Letter & Employment Agreement',
    type: 'employment_agreement',
    employeeId: '',
    employeeName: 'Jordan Kim',
    status: 'approved',
    notes: 'Signed electronically on acceptance date.',
  },
];

export const DEMO_REPORTS: DemoCodedRecord<CreateReportInput>[] = [
  {
    code: 'RPT-301',
    title: 'Onboarding completion — Q2 2026',
    periodLabel: 'Apr – Jun 2026',
    summary: 'Quarterly snapshot of active hires, task completion, and outstanding paperwork.',
    status: 'In progress',
    kpis: [
      { label: 'Active hires', value: '3', change: '+1' },
      { label: 'Avg. days to complete', value: '12', change: '-2d' },
      { label: 'Docs pending', value: '2', change: '-1' },
    ],
  },
  {
    code: 'RPT-302',
    title: 'Department onboarding scorecard',
    periodLabel: 'May 2026',
    summary: 'Completion rates for Engineering, Design, and Sales based on current sample hires.',
    status: 'Complete',
    kpis: [
      { label: 'Engineering', value: '50%', change: 'In progress' },
      { label: 'Design', value: '10%', change: 'Invited' },
      { label: 'Sales', value: '100%', change: 'Complete' },
    ],
  },
  {
    code: 'RPT-303',
    title: 'New hire 30-day check-in summary',
    periodLabel: 'Jun 2026',
    summary: 'Early-tenure feedback and recommended improvements for the first-month experience.',
    status: 'Draft',
    kpis: [
      { label: 'Check-ins completed', value: '1', change: 'Taylor Brooks' },
      { label: 'Open tasks', value: '3', change: 'Across 2 hires' },
      { label: 'Docs awaiting review', value: '1', change: 'W-4 form' },
    ],
  },
];
