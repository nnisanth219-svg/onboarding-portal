import type { DocumentListItem, EmployeeListItem, EmployeeStatus, TaskListItem } from '@/data/types';

export type OnboardingStats = {
  totalEmployees: number;
  pendingOnboarding: number;
  completedOnboarding: number;
  documentsPending: number;
  openTasks: number;
  completionRate: number;
};

const PENDING_EMPLOYEE_STATUSES: EmployeeStatus[] = ['invited', 'in_progress'];

export function computeOnboardingStats(
  employees: EmployeeListItem[],
  tasks: TaskListItem[],
  documents: DocumentListItem[],
): OnboardingStats {
  const totalEmployees = employees.length;
  const pendingOnboarding = employees.filter((e) => PENDING_EMPLOYEE_STATUSES.includes(e.status)).length;
  const completedOnboarding = employees.filter((e) => e.status === 'completed').length;
  const documentsPending = documents.filter((d) => d.status === 'required' || d.status === 'submitted').length;
  const openTasks = tasks.filter((t) => t.status !== 'done').length;
  const completionRate =
    totalEmployees > 0 ? Math.round((completedOnboarding / totalEmployees) * 100) : 0;

  return {
    totalEmployees,
    pendingOnboarding,
    completedOnboarding,
    documentsPending,
    openTasks,
    completionRate,
  };
}

export function departmentCompletionRates(employees: EmployeeListItem[]) {
  const byDept = new Map<string, { total: number; completed: number }>();

  for (const employee of employees) {
    const entry = byDept.get(employee.department) ?? { total: 0, completed: 0 };
    entry.total += 1;
    if (employee.status === 'completed') entry.completed += 1;
    byDept.set(employee.department, entry);
  }

  return Array.from(byDept.entries()).map(([name, { total, completed }]) => ({
    name,
    total,
    pending: total - completed,
    rate: total > 0 ? Math.round((completed / total) * 100) : 0,
  }));
}
