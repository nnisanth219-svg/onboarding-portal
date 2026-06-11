import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { Employee, EmployeeListItem, EmployeeStatus } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import {
  generateUniqueCode,
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import type {
  CreateEmployeeInput,
  ListEmployeesQuery,
  UpdateEmployeeInput,
} from '@/lib/validation/employees';

const EMPLOYEES_TABLE = 'employees';
const CODE_PREFIX = 'EMP';

function toEmployee(id: string, data: DocumentData): Employee {
  const d = data as Omit<Employee, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  };
  return {
    id,
    code: d.code ?? '',
    name: d.name ?? '',
    email: d.email ?? '',
    jobTitle: d.jobTitle ?? '',
    department: d.department ?? '',
    startDate: d.startDate ?? '',
    manager: d.manager ?? '',
    status: (d.status as EmployeeStatus) ?? 'invited',
    notes: d.notes ?? '',
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toListItem(employee: Employee): EmployeeListItem {
  return {
    id: employee.id,
    code: employee.code,
    name: employee.name,
    email: employee.email,
    jobTitle: employee.jobTitle,
    department: employee.department,
    startDate: employee.startDate,
    status: employee.status,
  };
}

function matchesSearch(employee: EmployeeListItem, query: string) {
  const q = query.toLowerCase();
  return (
    employee.name.toLowerCase().includes(q) ||
    employee.email.toLowerCase().includes(q) ||
    employee.department.toLowerCase().includes(q) ||
    employee.jobTitle.toLowerCase().includes(q) ||
    employee.code.toLowerCase().includes(q)
  );
}

async function emailTaken(ownerId: string, email: string, excludeId?: string): Promise<boolean> {
  const db = getAdminFirestore();
  const normalized = email.trim().toLowerCase();
  const snap = await appCollection(db, EMPLOYEES_TABLE).where(OWNER_ID_FIELD, '==', ownerId).get();

  return snap.docs.some((doc) => {
    if (doc.id === excludeId) return false;
    const value = doc.data().email;
    return typeof value === 'string' && value.trim().toLowerCase() === normalized;
  });
}

export async function listEmployees(
  ownerId: string,
  query: ListEmployeesQuery = {},
): Promise<EmployeeListItem[]> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  let items = await listCollection(
    EMPLOYEES_TABLE,
    ownerId,
    (id, data) => toListItem(toEmployee(id, data)),
    query.search,
    matchesSearch,
    'name',
  );

  if (query.department) {
    const dept = query.department.trim().toLowerCase();
    items = items.filter((item) => item.department.toLowerCase() === dept);
  }

  if (query.status) {
    items = items.filter((item) => item.status === query.status);
  }

  return items;
}

export async function getEmployee(ownerId: string, idOrCode: string): Promise<Employee | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(EMPLOYEES_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return null;
  return toEmployee(resolved.snap.id, resolved.snap.data()!);
}

export async function createEmployee(ownerId: string, input: CreateEmployeeInput): Promise<Employee> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  const email = input.email.trim().toLowerCase();
  if (await emailTaken(ownerId, email)) {
    throw new Error('An employee with this email already exists.');
  }

  const ref = appCollection(db, EMPLOYEES_TABLE).doc();
  const now = FieldValue.serverTimestamp();
  const code = await generateUniqueCode(EMPLOYEES_TABLE, CODE_PREFIX, ownerId);

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    code,
    name: input.name.trim(),
    email,
    jobTitle: input.jobTitle.trim(),
    department: input.department.trim(),
    startDate: input.startDate.trim(),
    manager: (input.manager ?? '').trim(),
    status: input.status ?? 'invited',
    notes: (input.notes ?? '').trim(),
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return toEmployee(created.id, created.data()!);
}

export async function updateEmployee(
  ownerId: string,
  idOrCode: string,
  input: UpdateEmployeeInput,
): Promise<Employee | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(EMPLOYEES_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return null;

  if (input.email !== undefined) {
    const email = input.email.trim().toLowerCase();
    if (await emailTaken(ownerId, email, resolved.snap.id)) {
      throw new Error('An employee with this email already exists.');
    }
  }

  const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.email !== undefined) patch.email = input.email.trim().toLowerCase();
  if (input.jobTitle !== undefined) patch.jobTitle = input.jobTitle.trim();
  if (input.department !== undefined) patch.department = input.department.trim();
  if (input.startDate !== undefined) patch.startDate = input.startDate.trim();
  if (input.manager !== undefined) patch.manager = input.manager.trim();
  if (input.status !== undefined) patch.status = input.status;
  if (input.notes !== undefined) patch.notes = input.notes.trim();

  await resolved.ref.update(patch);
  const updated = await resolved.ref.get();
  return toEmployee(updated.id, updated.data()!);
}

export async function deleteEmployee(ownerId: string, idOrCode: string): Promise<boolean> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(EMPLOYEES_TABLE, idOrCode, ownerId, {
    codePrefix: CODE_PREFIX,
  });
  if (!resolved) return false;
  await resolved.ref.delete();
  return true;
}
