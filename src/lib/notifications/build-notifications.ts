import type { AppNotification, DocumentListItem, EmployeeListItem, TaskListItem } from '@/data/types';

function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isDueSoon(dueDate: string) {
  const due = parseDate(dueDate);
  if (!due) return false;
  const now = Date.now();
  const diffMs = due.getTime() - now;
  return diffMs <= 48 * 60 * 60 * 1000;
}

function isOverdue(dueDate: string) {
  const due = parseDate(dueDate);
  if (!due) return false;
  return due.getTime() < Date.now();
}

function formatRelativeTime(value: string) {
  const date = parseDate(value);
  if (!date) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function buildWorkspaceNotifications(params: {
  tasks: TaskListItem[];
  documents: DocumentListItem[];
  employees: EmployeeListItem[];
}): AppNotification[] {
  const notifications: AppNotification[] = [];

  for (const document of params.documents) {
    if (document.status === 'submitted') {
      notifications.push({
        id: `document-review-${document.id}`,
        title: 'Document pending review',
        message: `${document.title} submitted by ${document.employeeName || 'an employee'}.`,
        category: 'document',
        href: `/tasks?view=documents&employeeId=${encodeURIComponent(document.employeeId)}`,
        createdAt: document.uploadedAt || new Date().toISOString(),
        priority: 'high',
      });
    } else if (document.status === 'required') {
      notifications.push({
        id: `document-required-${document.id}`,
        title: 'Document awaiting submission',
        message: `${document.title} is still required for ${document.employeeName || 'an employee'}.`,
        category: 'document',
        href: document.employeeId
          ? `/employees/${document.employeeId}`
          : '/tasks?view=documents',
        createdAt: document.uploadedAt || new Date().toISOString(),
        priority: 'normal',
      });
    }
  }

  for (const task of params.tasks) {
    if (task.status === 'done') continue;

    const overdue = isOverdue(task.dueDate);
    const dueSoon = isDueSoon(task.dueDate);

    notifications.push({
      id: `task-${task.id}`,
      title: overdue ? 'Overdue onboarding task' : dueSoon ? 'Task due soon' : 'Open onboarding task',
      message: `${task.title} · ${task.employeeName || 'Unassigned'}${
        task.dueDate ? ` · Due ${task.dueDate}` : ''
      }`,
      category: 'task',
      href: `/tasks/${task.id}`,
      createdAt: task.dueDate || new Date().toISOString(),
      priority: overdue || dueSoon ? 'high' : 'normal',
    });
  }

  for (const employee of params.employees) {
    if (employee.status !== 'invited' && employee.status !== 'in_progress') continue;

    notifications.push({
      id: `employee-${employee.id}`,
      title: employee.status === 'invited' ? 'New hire invited' : 'Onboarding in progress',
      message: `${employee.name} · ${employee.jobTitle || 'New hire'} · ${employee.department || 'Unassigned department'}`,
      category: 'employee',
      href: `/employees/${employee.id}`,
      createdAt: employee.startDate || new Date().toISOString(),
      priority: employee.status === 'invited' ? 'high' : 'normal',
    });
  }

  return notifications
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'high' ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 30);
}

export function getNotificationTimeLabel(notification: AppNotification) {
  return formatRelativeTime(notification.createdAt);
}
