import { z } from 'zod';

import { TASK_PRIORITIES, TASK_STATUSES } from '@/data/types';

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(160),
  description: z.string().max(2000).optional().default(''),
  employeeId: z.string().max(80).optional().default(''),
  employeeName: z.string().max(120).optional().default(''),
  dueDate: z.string().max(20).optional().default(''),
  priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
  status: z.enum(TASK_STATUSES).optional().default('pending'),
});

export const updateTaskSchema = createTaskSchema.partial();

export const listTasksQuerySchema = z.object({
  search: z.string().max(120).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  employeeId: z.string().max(80).optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
