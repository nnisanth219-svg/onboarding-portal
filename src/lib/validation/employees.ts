import { z } from 'zod';

import { EMPLOYEE_STATUSES } from '@/data/types';

export const createEmployeeSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(120),
  email: z.string().email('Enter a valid email address.'),
  jobTitle: z.string().min(1, 'Job title is required.').max(120),
  department: z.string().min(1, 'Department is required.').max(80),
  startDate: z.string().min(1, 'Start date is required.').max(20),
  manager: z.string().max(120).optional().default(''),
  status: z.enum(EMPLOYEE_STATUSES).optional().default('invited'),
  notes: z.string().max(2000).optional().default(''),
});

export const updateEmployeeSchema = createEmployeeSchema.partial();

export const listEmployeesQuerySchema = z.object({
  search: z.string().max(120).optional(),
  department: z.string().max(80).optional(),
  status: z.enum(EMPLOYEE_STATUSES).optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type ListEmployeesQuery = z.infer<typeof listEmployeesQuerySchema>;
