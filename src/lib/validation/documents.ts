import { z } from 'zod';

import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '@/data/types';

export const ALLOWED_DOCUMENT_MIME_TYPES = ['application/pdf'] as const;
export const ALLOWED_DOCUMENT_EXTENSIONS = ['.pdf'] as const;
export const MAX_DOCUMENT_FILE_SIZE = 10 * 1024 * 1024;

export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(160),
  type: z.enum(DOCUMENT_TYPES).optional().default('other'),
  employeeId: z.string().max(80).optional().default(''),
  employeeName: z.string().max(120).optional().default(''),
  status: z.enum(DOCUMENT_STATUSES).optional().default('required'),
  notes: z.string().max(2000).optional().default(''),
});

export const uploadDocumentFormSchema = z.object({
  title: z.string().min(1, 'Title is required.').max(160),
  type: z.enum(DOCUMENT_TYPES).optional().default('other'),
  employeeId: z.string().max(80).optional().default(''),
  employeeName: z.string().max(120).optional().default(''),
  status: z.enum(DOCUMENT_STATUSES).optional().default('submitted'),
  notes: z.string().max(2000).optional().default(''),
});

export const updateDocumentSchema = createDocumentSchema.partial();

export const listDocumentsQuerySchema = z.object({
  search: z.string().max(120).optional(),
  status: z.enum(DOCUMENT_STATUSES).optional(),
  employeeId: z.string().max(80).optional(),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UploadDocumentInput = z.infer<typeof uploadDocumentFormSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type ListDocumentsQuery = z.infer<typeof listDocumentsQuerySchema>;

export function isAllowedDocumentMimeType(mimeType: string) {
  return mimeType === 'application/pdf';
}

export function isPdfFile(file: File) {
  const lowerName = file.name.toLowerCase();
  const hasPdfExtension = lowerName.endsWith('.pdf');
  const hasPdfMime = !file.type || file.type === 'application/pdf';
  return hasPdfExtension && hasPdfMime;
}
