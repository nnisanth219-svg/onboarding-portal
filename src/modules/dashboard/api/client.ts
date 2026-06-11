import type { DocumentListItem, EmployeeListItem, TaskListItem } from '@/data/types';
import type { OnboardingStats } from '@/lib/dashboard/stats';
import { apiJson } from '@/lib/http/client';

export type DashboardSummary = {
  stats: OnboardingStats;
  employees: EmployeeListItem[];
  tasks: TaskListItem[];
  documents: DocumentListItem[];
  pendingTasks: TaskListItem[];
  limited?: boolean;
  roleName?: string | null;
};

export async function fetchDashboardSummary() {
  return apiJson<DashboardSummary>('/api/dashboard/summary');
}
