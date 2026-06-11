import type { AppSettings, TeamMember } from '@/data/types';
import { apiJson } from '@/lib/http/client';
import type {
  CreateAppSettingsInput,
  CreateTeamMemberInput,
  UpdateAppSettingsInput,
  UpdateTeamMemberInput,
} from '@/lib/validation/settings';

export async function fetchSettings() {
  return apiJson<{ settings: AppSettings; team: TeamMember[] }>('/api/settings');
}

export async function createSettingsApi(input: CreateAppSettingsInput) {
  return apiJson<{ settings: AppSettings }>('/api/settings', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateSettingsApi(input: UpdateAppSettingsInput) {
  return apiJson<{ settings: AppSettings }>('/api/settings', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function resetSettingsApi() {
  return apiJson<{ settings: AppSettings }>('/api/settings', {
    method: 'DELETE',
  });
}

export async function fetchTeamMembers() {
  return apiJson<{ team: TeamMember[] }>('/api/settings/team');
}

export async function fetchTeamMember(id: string) {
  return apiJson<{ member: TeamMember }>(`/api/settings/team/${encodeURIComponent(id)}`);
}

export async function createTeamMemberApi(input: CreateTeamMemberInput) {
  return apiJson<{ member: TeamMember }>('/api/settings/team', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateTeamMemberApi(id: string, input: UpdateTeamMemberInput) {
  return apiJson<{ member: TeamMember }>(`/api/settings/team/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteTeamMemberApi(id: string) {
  return apiJson<{ ok: boolean }>(`/api/settings/team/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
