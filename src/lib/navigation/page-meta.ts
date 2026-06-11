export type PageMeta = {
  title: string;
  subtitle?: string;
};

/** Top-level module titles for the app header */
const ROUTE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of your onboarding program',
  },
  '/employees': {
    title: 'Employees',
    subtitle: 'Manage new hires and onboarding status',
  },
  '/employees/new': {
    title: 'Add employee',
    subtitle: 'Create a new hire record for onboarding',
  },
  '/tasks': {
    title: 'Onboarding Tasks',
    subtitle: 'Checklists and action items for new hires',
  },
  '/tasks/new': {
    title: 'Create task',
    subtitle: 'Assign onboarding work to a team member',
  },
  '/reports': {
    title: 'Reports',
    subtitle: 'Analytics and onboarding insights',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Workspace and team configuration',
  },
};

export function resolvePageMeta(pathname: string): PageMeta {
  if (pathname.match(/^\/employees\/[^/]+\/edit$/)) {
    return { title: 'Edit employee', subtitle: 'Update hire details and onboarding status' };
  }

  if (pathname.match(/^\/employees\/[^/]+$/) && pathname !== '/employees/new') {
    return { title: 'Employee profile', subtitle: 'Onboarding details and activity' };
  }

  if (pathname.match(/^\/tasks\/[^/]+$/) && pathname !== '/tasks/new') {
    return { title: 'Task details', subtitle: 'Status, assignee, and progress' };
  }

  const exact = ROUTE_META[pathname];
  if (exact) return exact;

  for (const [route, meta] of Object.entries(ROUTE_META)) {
    if (route !== '/' && pathname.startsWith(route)) return meta;
  }

  return { title: 'Dashboard', subtitle: 'Overview of your onboarding program' };
}

export function resolveBreadcrumbs(pathname: string): { label: string; href?: string }[] | undefined {
  if (pathname === '/employees/new') {
    return [{ label: 'Employees', href: '/employees' }, { label: 'Add employee' }];
  }

  const editMatch = pathname.match(/^\/employees\/([^/]+)\/edit$/);
  if (editMatch) {
    return [
      { label: 'Employees', href: '/employees' },
      { label: 'Profile', href: `/employees/${editMatch[1]}` },
      { label: 'Edit' },
    ];
  }

  const profileMatch = pathname.match(/^\/employees\/([^/]+)$/);
  if (profileMatch && pathname !== '/employees/new') {
    return [{ label: 'Employees', href: '/employees' }, { label: 'Profile' }];
  }

  if (pathname === '/tasks/new') {
    return [{ label: 'Onboarding Tasks', href: '/tasks' }, { label: 'Create task' }];
  }

  const taskMatch = pathname.match(/^\/tasks\/([^/]+)$/);
  if (taskMatch && pathname !== '/tasks/new') {
    return [{ label: 'Onboarding Tasks', href: '/tasks' }, { label: 'Details' }];
  }

  return undefined;
}
