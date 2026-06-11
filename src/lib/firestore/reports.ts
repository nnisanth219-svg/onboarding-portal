import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { Report, ReportListItem, ReportStatus } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  generateUniqueCode,
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import type { CreateReportInput, ListReportsQuery, UpdateReportInput } from '@/lib/validation/reports';

const REPORTS_TABLE = 'reports';
const CODE_PREFIX = 'RPT';

function toReport(id: string, data: DocumentData): Report {
  const d = data as Omit<Report, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  };
  return {
    id,
    code: d.code ?? '',
    title: d.title ?? '',
    periodLabel: d.periodLabel ?? '',
    summary: d.summary ?? '',
    kpis: Array.isArray(d.kpis) ? d.kpis : [],
    status: (d.status as ReportStatus) ?? 'Draft',
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toListItem(report: Report): ReportListItem {
  return {
    id: report.id,
    code: report.code,
    title: report.title,
    periodLabel: report.periodLabel,
    status: report.status,
  };
}

function matchesSearch(report: ReportListItem, query: string) {
  const q = query.toLowerCase();
  return (
    report.title.toLowerCase().includes(q) ||
    report.periodLabel.toLowerCase().includes(q) ||
    report.code.toLowerCase().includes(q) ||
    report.status.toLowerCase().includes(q)
  );
}

export async function listReports(ownerId: string, query: ListReportsQuery = {}): Promise<ReportListItem[]> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  let items = await listCollection(
    REPORTS_TABLE,
    ownerId,
    (id, data) => toListItem(toReport(id, data)),
    query.search,
    matchesSearch,
    'title',
  );

  if (query.status) {
    items = items.filter((item) => item.status === query.status);
  }

  return items;
}

export async function getReport(ownerId: string, idOrCode: string): Promise<Report | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(REPORTS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;
  return toReport(resolved.snap.id, resolved.snap.data()!);
}

export async function createReport(ownerId: string, input: CreateReportInput): Promise<Report> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  const ref = appCollection(db, REPORTS_TABLE).doc();
  const now = FieldValue.serverTimestamp();
  const code = await generateUniqueCode(REPORTS_TABLE, CODE_PREFIX, ownerId);

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    code,
    title: input.title.trim(),
    periodLabel: input.periodLabel.trim(),
    summary: (input.summary ?? '').trim(),
    kpis: input.kpis ?? [],
    status: input.status ?? 'Draft',
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return toReport(created.id, created.data()!);
}

export async function updateReport(
  ownerId: string,
  idOrCode: string,
  input: UpdateReportInput,
): Promise<Report | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(REPORTS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;

  const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.periodLabel !== undefined) patch.periodLabel = input.periodLabel.trim();
  if (input.summary !== undefined) patch.summary = input.summary.trim();
  if (input.kpis !== undefined) patch.kpis = input.kpis;
  if (input.status !== undefined) patch.status = input.status;

  await resolved.ref.update(patch);
  const updated = await resolved.ref.get();
  return toReport(updated.id, updated.data()!);
}

export async function deleteReport(ownerId: string, idOrCode: string): Promise<boolean> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(REPORTS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return false;
  await resolved.ref.delete();
  return true;
}
