import { z } from 'zod';

import { ALL_PERMISSIONS, PERMISSION_ALL } from '@/lib/rbac/permissions';

const ALLOWED_PERMISSIONS = new Set<string>([...ALL_PERMISSIONS, PERMISSION_ALL]);

const permissionSchema = z
  .string()
  .refine((value) => ALLOWED_PERMISSIONS.has(value), 'Invalid permission.');

export const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required.').max(80),
  slug: z
    .string()
    .max(60)
    .optional()
    .transform((v) => (v?.trim() ? v.trim().toLowerCase().replace(/\s+/g, '_') : undefined)),
  description: z.string().max(500).optional().default(''),
  permissions: z.array(permissionSchema).min(1, 'Select at least one permission.'),
});

export const updateRoleSchema = createRoleSchema.partial();

export const assignUserRoleSchema = z.object({
  email: z.string().email('Valid email is required.'),
  userName: z.string().max(120).optional().default(''),
  userId: z.string().max(80).optional().default(''),
  roleId: z.string().min(1, 'Role is required.'),
});

export const updateUserRoleAssignmentSchema = z.object({
  roleId: z.string().min(1, 'Role is required.'),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
export type UpdateUserRoleAssignmentInput = z.infer<typeof updateUserRoleAssignmentSchema>;
