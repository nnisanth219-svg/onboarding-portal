import { z } from 'zod';

import { REPORT_STATUSES } from '@/data/types';

const kpiSchema = z.object({
  label: z.string().min(1).max(80),
  value: z.string().min(1).max(40),
  change: z.string().max(40).optional().default(''),
});

export const createReportSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(160),
  periodLabel: z.string().min(1).max(80),
  summary: z.string().max(2000).optional().default(''),
  kpis: z.array(kpiSchema).max(12).optional().default([]),
  status: z.enum(REPORT_STATUSES).optional().default('Draft'),
});

export const updateReportSchema = createReportSchema.partial();

export const listReportsQuerySchema = z.object({
  search: z.string().max(120).optional(),
  status: z.enum(REPORT_STATUSES).optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
export type ListReportsQuery = z.infer<typeof listReportsQuerySchema>;
