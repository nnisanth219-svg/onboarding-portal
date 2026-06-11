import type { Task, TaskListItem } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from '@/lib/validation/tasks';

function toQueryString(query?: ListTasksQuery) {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.priority) params.set('priority', query.priority);
  if (query.employeeId) params.set('employeeId', query.employeeId);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchTasks(query?: ListTasksQuery) {
  return apiJson<{ tasks: TaskListItem[] }>(`/api/tasks${toQueryString(query)}`);
}

export async function fetchTask(id: string) {
  return apiJson<{ task: Task }>(`/api/tasks/${encodeURIComponent(id)}`);
}

export async function createTaskApi(input: CreateTaskInput) {
  return apiJson<{ task: Task }>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateTaskApi(id: string, input: UpdateTaskInput) {
  return apiJson<{ task: Task }>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteTaskApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
