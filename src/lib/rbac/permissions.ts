/** Wildcard grants every permission (Super Admin). */
export const PERMISSION_ALL = '*' as const;

export const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard.view',

  EMPLOYEES_VIEW: 'employees.view',
  EMPLOYEES_CREATE: 'employees.create',
  EMPLOYEES_EDIT: 'employees.edit',
  EMPLOYEES_DELETE: 'employees.delete',

  TASKS_VIEW: 'tasks.view',
  TASKS_CREATE: 'tasks.create',
  TASKS_EDIT: 'tasks.edit',
  TASKS_DELETE: 'tasks.delete',

  DOCUMENTS_VIEW: 'documents.view',
  DOCUMENTS_CREATE: 'documents.create',
  DOCUMENTS_EDIT: 'documents.edit',
  DOCUMENTS_DELETE: 'documents.delete',

  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',

  SETTINGS_VIEW: 'settings.view',
  SETTINGS_EDIT: 'settings.edit',

  USER_MANAGEMENT_VIEW: 'user_management.view',
  ROLES_VIEW: 'roles.view',
  ROLES_CREATE: 'roles.create',
  ROLES_EDIT: 'roles.edit',
  ROLES_DELETE: 'roles.delete',
  ROLES_ASSIGN: 'roles.assign',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS] | typeof PERMISSION_ALL;

export const SUPER_ADMIN_ROLE_SLUG = 'super_admin';
export const SUPER_ADMIN_ROLE_NAME = 'Super Admin';

export const ALL_PERMISSIONS: Permission[] = Object.values(PERMISSIONS);

export type PermissionGroup = {
  id: string;
  label: string;
  description: string;
  permissions: { key: Permission; label: string; description?: string }[];
};

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Executive overview and workspace summary',
    permissions: [{ key: PERMISSIONS.DASHBOARD_VIEW, label: 'View dashboard' }],
  },
  {
    id: 'employees',
    label: 'Employees',
    description: 'New hire records and onboarding profiles',
    permissions: [
      { key: PERMISSIONS.EMPLOYEES_VIEW, label: 'View employees' },
      { key: PERMISSIONS.EMPLOYEES_CREATE, label: 'Create employees' },
      { key: PERMISSIONS.EMPLOYEES_EDIT, label: 'Edit employees' },
      { key: PERMISSIONS.EMPLOYEES_DELETE, label: 'Delete employees' },
    ],
  },
  {
    id: 'tasks',
    label: 'Onboarding Tasks',
    description: 'Task checklists and assignments',
    permissions: [
      { key: PERMISSIONS.TASKS_VIEW, label: 'View tasks' },
      { key: PERMISSIONS.TASKS_CREATE, label: 'Create tasks' },
      { key: PERMISSIONS.TASKS_EDIT, label: 'Edit tasks' },
      { key: PERMISSIONS.TASKS_DELETE, label: 'Delete tasks' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    description: 'Onboarding paperwork and uploads',
    permissions: [
      { key: PERMISSIONS.DOCUMENTS_VIEW, label: 'View documents' },
      { key: PERMISSIONS.DOCUMENTS_CREATE, label: 'Upload documents' },
      { key: PERMISSIONS.DOCUMENTS_EDIT, label: 'Edit documents' },
      { key: PERMISSIONS.DOCUMENTS_DELETE, label: 'Delete documents' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    description: 'Analytics and exports',
    permissions: [
      { key: PERMISSIONS.REPORTS_VIEW, label: 'View reports' },
      { key: PERMISSIONS.REPORTS_EXPORT, label: 'Export reports' },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Workspace configuration',
    permissions: [
      { key: PERMISSIONS.SETTINGS_VIEW, label: 'View settings' },
      { key: PERMISSIONS.SETTINGS_EDIT, label: 'Edit settings' },
    ],
  },
  {
    id: 'user_management',
    label: 'User Management',
    description: 'Roles, permissions, and user access',
    permissions: [
      { key: PERMISSIONS.USER_MANAGEMENT_VIEW, label: 'View user management' },
      { key: PERMISSIONS.ROLES_VIEW, label: 'View roles' },
      { key: PERMISSIONS.ROLES_CREATE, label: 'Create roles' },
      { key: PERMISSIONS.ROLES_EDIT, label: 'Edit roles' },
      { key: PERMISSIONS.ROLES_DELETE, label: 'Delete roles' },
      { key: PERMISSIONS.ROLES_ASSIGN, label: 'Assign roles to users' },
    ],
  },
];

export function hasPermission(granted: string[], required: Permission | Permission[]): boolean {
  if (!granted.length) return false;
  if (granted.includes(PERMISSION_ALL)) return true;
  const requiredList = Array.isArray(required) ? required : [required];
  return requiredList.some((perm) => granted.includes(perm));
}

export function hasEveryPermission(granted: string[], required: Permission[]): boolean {
  if (granted.includes(PERMISSION_ALL)) return true;
  return required.every((perm) => granted.includes(perm));
}
