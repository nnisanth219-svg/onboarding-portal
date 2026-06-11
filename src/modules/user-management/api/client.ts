import type { AppRole, UserRoleAssignment } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type {
  AssignUserRoleInput,
  CreateRoleInput,
  UpdateRoleInput,
  UpdateUserRoleAssignmentInput,
} from '@/lib/validation/roles';

export async function fetchRoles() {
  return apiJson<{ roles: AppRole[] }>('/api/roles');
}

export async function fetchRole(id: string) {
  return apiJson<{ role: AppRole }>(`/api/roles/${encodeURIComponent(id)}`);
}

export async function createRoleApi(input: CreateRoleInput) {
  return apiJson<{ role: AppRole }>('/api/roles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateRoleApi(id: string, input: UpdateRoleInput) {
  return apiJson<{ role: AppRole }>(`/api/roles/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteRoleApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/roles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchUserRoleAssignments() {
  return apiJson<{ assignments: UserRoleAssignment[] }>('/api/user-role-assignments');
}

export async function assignUserRoleApi(input: AssignUserRoleInput) {
  return apiJson<{ assignment: UserRoleAssignment }>('/api/user-role-assignments', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateUserRoleAssignmentApi(id: string, input: UpdateUserRoleAssignmentInput) {
  return apiJson<{ assignment: UserRoleAssignment }>(
    `/api/user-role-assignments/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
}

export async function deleteUserRoleAssignmentApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/user-role-assignments/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
