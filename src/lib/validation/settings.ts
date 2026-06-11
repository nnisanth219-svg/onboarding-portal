import { z } from 'zod';

import { TEAM_STATUSES } from '@/data/types';

const notificationSchema = z.object({
  label: z.string().min(1).max(80),
  detail: z.string().max(200).optional().default(''),
  channel: z.string().max(80).optional().default(''),
  enabled: z.boolean().optional().default(true),
});

const securitySchema = z.object({
  title: z.string().min(1).max(80),
  detail: z.string().max(300).optional().default(''),
  enabled: z.boolean().optional().default(true),
});

export const createAppSettingsSchema = z.object({
  companyName: z.string().min(1, 'Company name is required.').max(120),
  tagline: z.string().max(200).optional(),
  homeCity: z.string().max(120).optional(),
  coordinatorEmail: z.union([z.string().email(), z.literal('')]).optional(),
  theme: z.string().max(40).optional(),
  timezone: z.string().max(60).optional(),
  weeklyDigest: z.boolean().optional(),
  notificationPrefs: z.array(notificationSchema).max(20).optional(),
  securityPolicies: z.array(securitySchema).max(20).optional(),
  integrationNotes: z.string().max(3000).optional(),
});

export const updateAppSettingsSchema = createAppSettingsSchema.partial();

export const createTeamMemberSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(120),
  role: z.string().min(1, 'Role is required.').max(80),
  status: z.enum(TEAM_STATUSES).optional().default('Active'),
});

export const updateTeamMemberSchema = createTeamMemberSchema.partial();

export type CreateAppSettingsInput = z.infer<typeof createAppSettingsSchema>;
export type UpdateAppSettingsInput = z.infer<typeof updateAppSettingsSchema>;
export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
