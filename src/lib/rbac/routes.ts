import { PERMISSIONS, type Permission } from '@/lib/rbac/permissions';

/** Page route → required view permission (first match wins). */
export const ROUTE_PERMISSIONS: { pattern: string | RegExp; permission: Permission }[] = [
  { pattern: '/user-management', permission: PERMISSIONS.USER_MANAGEMENT_VIEW },
  { pattern: '/employees/new', permission: PERMISSIONS.EMPLOYEES_CREATE },
  { pattern: /^\/employees\/[^/]+\/edit$/, permission: PERMISSIONS.EMPLOYEES_EDIT },
  { pattern: '/employees', permission: PERMISSIONS.EMPLOYEES_VIEW },
  { pattern: '/tasks/new', permission: PERMISSIONS.TASKS_CREATE },
  { pattern: /^\/tasks\/[^/]+$/, permission: PERMISSIONS.TASKS_VIEW },
  { pattern: '/tasks', permission: PERMISSIONS.TASKS_VIEW },
  { pattern: '/reports', permission: PERMISSIONS.REPORTS_VIEW },
  { pattern: '/settings', permission: PERMISSIONS.SETTINGS_VIEW },
  { pattern: '/notifications', permission: PERMISSIONS.DASHBOARD_VIEW },
  { pattern: '/', permission: PERMISSIONS.DASHBOARD_VIEW },
];

export function permissionForPath(pathname: string): Permission | null {
  for (const entry of ROUTE_PERMISSIONS) {
    if (typeof entry.pattern === 'string') {
      if (pathname === entry.pattern || pathname.startsWith(`${entry.pattern}/`)) {
        return entry.permission;
      }
    } else if (entry.pattern.test(pathname)) {
      return entry.permission;
    }
  }
  return null;
}

export type NavItem = {
  label: string;
  href: string;
  permission: Permission;
  children?: { label: string; href: string; permission: Permission }[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', permission: PERMISSIONS.DASHBOARD_VIEW },
  { label: 'Employees', href: '/employees', permission: PERMISSIONS.EMPLOYEES_VIEW },
  { label: 'Onboarding Tasks', href: '/tasks', permission: PERMISSIONS.TASKS_VIEW },
  { label: 'Reports', href: '/reports', permission: PERMISSIONS.REPORTS_VIEW },
  {
    label: 'User Management',
    href: '/user-management',
    permission: PERMISSIONS.USER_MANAGEMENT_VIEW,
    children: [
      {
        label: 'Roles & Permissions',
        href: '/user-management/roles',
        permission: PERMISSIONS.ROLES_VIEW,
      },
    ],
  },
  { label: 'Settings', href: '/settings', permission: PERMISSIONS.SETTINGS_VIEW },
];
