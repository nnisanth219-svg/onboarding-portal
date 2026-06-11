import { FieldValue, type DocumentData } from 'firebase-admin/firestore';

import type { Task, TaskListItem, TaskPriority, TaskStatus } from '@/data/types';
import { appCollection, ensureAppTables } from '@/lib/firebase/collections';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { getEmployee } from '@/lib/firestore/employees';
import {
  generateUniqueCode,
  listCollection,
  OWNER_ID_FIELD,
  resolveRecordRef,
  timestampToIso,
} from '@/lib/firestore/helpers';
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from '@/lib/validation/tasks';

const TASKS_TABLE = 'tasks';
const CODE_PREFIX = 'TSK';

function toTask(id: string, data: DocumentData): Task {
  const d = data as Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & {
    createdAt: unknown;
    updatedAt: unknown;
  };
  return {
    id,
    code: d.code ?? '',
    title: d.title ?? '',
    description: d.description ?? '',
    employeeId: d.employeeId ?? '',
    employeeName: d.employeeName ?? '',
    dueDate: d.dueDate ?? '',
    priority: (d.priority as TaskPriority) ?? 'medium',
    status: (d.status as TaskStatus) ?? 'pending',
    createdAt: timestampToIso(d.createdAt),
    updatedAt: timestampToIso(d.updatedAt),
  };
}

function toListItem(task: Task): TaskListItem {
  return {
    id: task.id,
    code: task.code,
    title: task.title,
    employeeId: task.employeeId,
    employeeName: task.employeeName,
    dueDate: task.dueDate,
    priority: task.priority,
    status: task.status,
  };
}

function matchesSearch(task: TaskListItem, query: string) {
  const q = query.toLowerCase();
  return (
    task.title.toLowerCase().includes(q) ||
    task.employeeName.toLowerCase().includes(q) ||
    task.code.toLowerCase().includes(q) ||
    task.status.toLowerCase().includes(q) ||
    task.priority.toLowerCase().includes(q)
  );
}

async function resolveEmployeeFields(
  ownerId: string,
  employeeId: string,
  employeeName: string,
): Promise<{ employeeId: string; employeeName: string }> {
  const id = employeeId.trim();
  if (!id) {
    return { employeeId: '', employeeName: employeeName.trim() };
  }
  const employee = await getEmployee(ownerId, id);
  return {
    employeeId: employee?.id ?? id,
    employeeName: employee?.name ?? employeeName.trim(),
  };
}

export async function listTasks(ownerId: string, query: ListTasksQuery = {}): Promise<TaskListItem[]> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  let items = await listCollection(
    TASKS_TABLE,
    ownerId,
    (id, data) => toListItem(toTask(id, data)),
    query.search,
    matchesSearch,
    'title',
  );

  if (query.status) {
    items = items.filter((item) => item.status === query.status);
  }
  if (query.priority) {
    items = items.filter((item) => item.priority === query.priority);
  }
  if (query.employeeId) {
    const employeeId = query.employeeId.trim();
    items = items.filter((item) => item.employeeId === employeeId);
  }

  return items;
}

export async function getTask(ownerId: string, idOrCode: string): Promise<Task | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(TASKS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;
  return toTask(resolved.snap.id, resolved.snap.data()!);
}

export async function createTask(ownerId: string, input: CreateTaskInput): Promise<Task> {
  const db = getAdminFirestore();
  await ensureAppTables(db);

  const employeeFields = await resolveEmployeeFields(
    ownerId,
    input.employeeId ?? '',
    input.employeeName ?? '',
  );

  const ref = appCollection(db, TASKS_TABLE).doc();
  const now = FieldValue.serverTimestamp();
  const code = await generateUniqueCode(TASKS_TABLE, CODE_PREFIX, ownerId);

  await ref.set({
    [OWNER_ID_FIELD]: ownerId,
    code,
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    employeeId: employeeFields.employeeId,
    employeeName: employeeFields.employeeName,
    dueDate: (input.dueDate ?? '').trim(),
    priority: input.priority ?? 'medium',
    status: input.status ?? 'pending',
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return toTask(created.id, created.data()!);
}

export async function updateTask(
  ownerId: string,
  idOrCode: string,
  input: UpdateTaskInput,
): Promise<Task | null> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(TASKS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return null;

  const patch: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };
  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined) patch.description = input.description.trim();
  if (input.dueDate !== undefined) patch.dueDate = input.dueDate.trim();
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.status !== undefined) patch.status = input.status;

  if (input.employeeId !== undefined || input.employeeName !== undefined) {
    const current = toTask(resolved.snap.id, resolved.snap.data()!);
    const employeeFields = await resolveEmployeeFields(
      ownerId,
      input.employeeId ?? current.employeeId,
      input.employeeName ?? current.employeeName,
    );
    patch.employeeId = employeeFields.employeeId;
    patch.employeeName = employeeFields.employeeName;
  }

  await resolved.ref.update(patch);
  const updated = await resolved.ref.get();
  return toTask(updated.id, updated.data()!);
}

export async function deleteTask(ownerId: string, idOrCode: string): Promise<boolean> {
  const db = getAdminFirestore();
  await ensureAppTables(db);
  const resolved = await resolveRecordRef(TASKS_TABLE, idOrCode, ownerId, { codePrefix: CODE_PREFIX });
  if (!resolved) return false;
  await resolved.ref.delete();
  return true;
}
