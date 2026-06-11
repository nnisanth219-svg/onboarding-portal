import type { Employee, EmployeeListItem } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type {
  CreateEmployeeInput,
  ListEmployeesQuery,
  UpdateEmployeeInput,
} from '@/lib/validation/employees';

function toQueryString(query?: ListEmployeesQuery) {
  if (!query) return '';
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.department) params.set('department', query.department);
  if (query.status) params.set('status', query.status);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchEmployees(query?: ListEmployeesQuery) {
  return apiJson<{ employees: EmployeeListItem[] }>(`/api/employees${toQueryString(query)}`);
}

export async function fetchEmployee(id: string) {
  return apiJson<{ employee: Employee }>(`/api/employees/${encodeURIComponent(id)}`);
}

export async function createEmployeeApi(input: CreateEmployeeInput) {
  return apiJson<{ employee: Employee }>('/api/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateEmployeeApi(id: string, input: UpdateEmployeeInput) {
  return apiJson<{ employee: Employee }>(`/api/employees/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteEmployeeApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/employees/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
