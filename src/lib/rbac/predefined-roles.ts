import { PERMISSION_ALL, PERMISSIONS } from '@/lib/rbac/permissions';

export type PredefinedRole = {
  slug: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
};

export const PREDEFINED_ROLES: PredefinedRole[] = [
  {
    slug: 'super_admin',
    name: 'Super Admin',
    description: 'Full access to every module, setting, and administrative action. Reserved for the workspace owner.',
    permissions: [PERMISSION_ALL],
    isSystem: true,
  },
  {
    slug: 'hr_manager',
    name: 'HR Manager',
    description: 'Manages the full onboarding program — employees, tasks, documents, and reports.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.EMPLOYEES_CREATE,
      PERMISSIONS.EMPLOYEES_EDIT,
      PERMISSIONS.EMPLOYEES_DELETE,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.TASKS_CREATE,
      PERMISSIONS.TASKS_EDIT,
      PERMISSIONS.TASKS_DELETE,
      PERMISSIONS.DOCUMENTS_VIEW,
      PERMISSIONS.DOCUMENTS_CREATE,
      PERMISSIONS.DOCUMENTS_EDIT,
      PERMISSIONS.DOCUMENTS_DELETE,
      PERMISSIONS.REPORTS_VIEW,
      PERMISSIONS.REPORTS_EXPORT,
      PERMISSIONS.SETTINGS_VIEW,
    ],
    isSystem: true,
  },
  {
    slug: 'hr_executive',
    name: 'HR Executive',
    description: 'Handles day-to-day onboarding operations for new hires.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.EMPLOYEES_CREATE,
      PERMISSIONS.EMPLOYEES_EDIT,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.TASKS_CREATE,
      PERMISSIONS.TASKS_EDIT,
      PERMISSIONS.DOCUMENTS_VIEW,
      PERMISSIONS.DOCUMENTS_CREATE,
      PERMISSIONS.DOCUMENTS_EDIT,
      PERMISSIONS.REPORTS_VIEW,
    ],
    isSystem: true,
  },
  {
    slug: 'recruiter',
    name: 'Recruiter',
    description: 'Focuses on bringing new hires into the pipeline and initial onboarding tasks.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.EMPLOYEES_CREATE,
      PERMISSIONS.EMPLOYEES_EDIT,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.TASKS_CREATE,
      PERMISSIONS.DOCUMENTS_VIEW,
    ],
    isSystem: true,
  },
  {
    slug: 'team_lead',
    name: 'Team Lead',
    description: 'Oversees team onboarding progress and task completion.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.TASKS_EDIT,
      PERMISSIONS.DOCUMENTS_VIEW,
    ],
    isSystem: true,
  },
  {
    slug: 'employee',
    name: 'Employee',
    description: 'Standard onboarded employee with access to assigned tasks and documents.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.DOCUMENTS_VIEW,
    ],
    isSystem: true,
  },
  {
    slug: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to onboarding records and reports.',
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.EMPLOYEES_VIEW,
      PERMISSIONS.TASKS_VIEW,
      PERMISSIONS.DOCUMENTS_VIEW,
      PERMISSIONS.REPORTS_VIEW,
    ],
    isSystem: true,
  },
];
