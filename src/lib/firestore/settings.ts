import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type {
  AppSettings,
  NotificationPref,
  SecurityPolicy,
  TeamMember,
  TeamMemberStatus,
} from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  listByOwner,
  OWNER_ID_FIELD,
  resolveTeamMemberRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import type {
  CreateAppSettingsInput,
  CreateTeamMemberInput,
  UpdateAppSettingsInput,
  UpdateTeamMemberInput,
} from '@/lib/validation/settings';

const SETTINGS_TABLE = 'app_settings';
const TEAM_TABLE = 'team_members';

const DEFAULT_NOTIFICATIONS: NotificationPref[] = [
  { label: 'Onboarding digest', detail: 'Daily summary at 8:00 AM', channel: 'Email', enabled: true },
  { label: 'Task reminders', detail: 'Due date alerts for HR assignees', channel: 'App', enabled: true },
  { label: 'Document approvals', detail: 'When a hire submits paperwork', channel: 'Email', enabled: true },
];

const DEFAULT_SECURITY: SecurityPolicy[] = [
  { title: 'Multi-factor authentication', detail: 'Required for HR administrators', enabled: true },
  { title: 'Device approvals', detail: 'Review pending laptop sign-ins', enabled: true },
  { title: 'Document retention', detail: '90-day retention for uploaded files', enabled: true },
];

function toSettings(id: string, data: DocumentData): AppSettings {
  const d = data as Omit<AppSettings, 'id' | 'updatedAt'> & { updatedAt: unknown };
  return {
    id,
    companyName: d.companyName ?? 'OnboardHub',
    tagline: d.tagline ?? 'Streamline every new hire journey.',
    homeCity: d.homeCity ?? '',
    coordinatorEmail: d.coordinatorEmail ?? '',
    theme: d.theme ?? 'light',
    timezone: d.timezone ?? 'America/Los_Angeles',
    weeklyDigest: d.weeklyDigest ?? true,
    notificationPrefs: d.notificationPrefs ?? DEFAULT_NOTIFICATIONS,
    securityPolicies: d.securityPolicies ?? DEFAULT_SECURITY,
    integrationNotes: d.integrationNotes ?? '',
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toTeamMember(id: string, data: DocumentData): TeamMember {
  const d = data as { name: string; role: string; status: TeamMemberStatus; createdAt: unknown; updatedAt: unknown };
  return {
    id,
    name: d.name,
    role: d.role,
    status: d.status ?? 'Active',
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function defaultSettingsPayload(ownerId: string, input?: CreateAppSettingsInput) {
  const now = FieldValue.serverTimestamp();
  return {
    [OWNER_ID_FIELD]: ownerId,
    companyName: input?.companyName?.trim() ?? 'OnboardHub',
    tagline: input?.tagline?.trim() ?? 'Streamline every new hire journey.',
    homeCity: input?.homeCity?.trim() ?? 'San Francisco',
    coordinatorEmail: input?.coordinatorEmail?.trim() ?? '',
    theme: input?.theme?.trim() ?? 'light',
    timezone: input?.timezone?.trim() ?? 'America/Los_Angeles',
    weeklyDigest: input?.weeklyDigest ?? true,
    notificationPrefs: input?.notificationPrefs ?? DEFAULT_NOTIFICATIONS,
    securityPolicies: input?.securityPolicies ?? DEFAULT_SECURITY,
    integrationNotes: input?.integrationNotes?.trim() ?? '',
    createdAt: now,
    updatedAt: now,
  };
}

export async function getAppSettings(ownerId: string): Promise<AppSettings> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const ref = appCollection(db, SETTINGS_TABLE).doc(ownerId);
  const snap = await ref.get();

  if (!snap.exists) {
    await ref.set(defaultSettingsPayload(ownerId));
    const created = await ref.get();
    return toSettings(created.id, created.data()!);
  }

  return toSettings(snap.id, snap.data()!);
}

export async function createAppSettings(
  ownerId: string,
  input: CreateAppSettingsInput,
): Promise<AppSettings> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const ref = appCollection(db, SETTINGS_TABLE).doc(ownerId);
  const existing = await ref.get();

  if (existing.exists) {
    throw new Error('Settings already exist. Use PATCH to update.');
  }

  await ref.set(defaultSettingsPayload(ownerId, input));
  const created = await ref.get();
  return toSettings(created.id, created.data()!);
}

export async function resetAppSettings(ownerId: string): Promise<AppSettings> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const ref = appCollection(db, SETTINGS_TABLE).doc(ownerId);
  await ref.delete();
  return getAppSettings(ownerId);
}

export async function updateAppSettings(
  ownerId: string,
  input: UpdateAppSettingsInput,
): Promise<AppSettings> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const ref = appCollection(db, SETTINGS_TABLE).doc(ownerId);
  const existing = await ref.get();

  if (!existing.exists) {
    await getAppSettings(ownerId);
  }

  const patch: Record<string, unknown> = {
    [OWNER_ID_FIELD]: ownerId,
    updatedAt: FieldValue.serverTimestamp(),
  };
  if (input.companyName !== undefined) patch.companyName = input.companyName.trim();
  if (input.tagline !== undefined) patch.tagline = input.tagline.trim();
  if (input.homeCity !== undefined) patch.homeCity = input.homeCity.trim();
  if (input.coordinatorEmail !== undefined) patch.coordinatorEmail = input.coordinatorEmail.trim();
  if (input.theme !== undefined) patch.theme = input.theme.trim();
  if (input.timezone !== undefined) patch.timezone = input.timezone.trim();
  if (input.weeklyDigest !== undefined) patch.weeklyDigest = input.weeklyDigest;
  if (input.notificationPrefs !== undefined) patch.notificationPrefs = input.notificationPrefs;
  if (input.securityPolicies !== undefined) patch.securityPolicies = input.securityPolicies;
  if (input.integrationNotes !== undefined) patch.integrationNotes = input.integrationNotes.trim();

  await ref.set(patch, { merge: true });
  const updated = await ref.get();
  return toSettings(updated.id, updated.data()!);
}

export async function listTeamMembers(ownerId: string): Promise<TeamMember[]> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  return listByOwner(TEAM_TABLE, ownerId, toTeamMember);
}

export async function getTeamMember(ownerId: string, id: string): Promise<TeamMember | null> {
  const resolved = await resolveTeamMemberRef(id, ownerId);
  if (!resolved) return null;
  return toTeamMember(resolved.snap.id, resolved.snap.data()!);
}

export async function createTeamMember(
  ownerId: string,
  input: CreateTeamMemberInput,
): Promise<TeamMember> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const ref = appCollection(db, TEAM_TABLE).doc();
  const now = FieldValue.serverTimestamp();

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    name: input.name.trim(),
    role: input.role.trim(),
    status: input.status ?? 'Active',
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return toTeamMember(created.id, created.data()!);
}

export async function updateTeamMember(
  ownerId: string,
  id: string,
  input: UpdateTeamMemberInput,
): Promise<TeamMember | null> {
  const resolved = await resolveTeamMemberRef(id, ownerId);
  if (!resolved) return null;

  const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.role !== undefined) patch.role = input.role.trim();
  if (input.status !== undefined) patch.status = input.status;

  await resolved.ref.update(patch);
  const updated = await resolved.ref.get();
  return toTeamMember(updated.id, updated.data()!);
}

export async function deleteTeamMember(ownerId: string, id: string): Promise<boolean> {
  const resolved = await resolveTeamMemberRef(id, ownerId);
  if (!resolved) return false;
  await resolved.ref.delete();
  return true;
}
