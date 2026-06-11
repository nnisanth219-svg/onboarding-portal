export const EMPLOYEE_STATUSES = ['invited', 'in_progress', 'completed', 'archived'] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export const TASK_STATUSES = ['pending', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const DOCUMENT_TYPES = [
  'identity_verification',
  'tax_withholding',
  'payroll_setup',
  'employment_agreement',
  'employee_handbook',
  'company_policy',
  'benefits_enrollment',
  'training_acknowledgment',
  'policy',
  'handbook',
  'tax_form',
  'contract',
  'other',
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_STATUSES = ['required', 'submitted', 'approved'] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const REPORT_STATUSES = ['Draft', 'In progress', 'Complete'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const TEAM_STATUSES = ['Active', 'Pending invite'] as const;
export type TeamMemberStatus = (typeof TEAM_STATUSES)[number];

export type NotificationPref = {
  label: string;
  detail: string;
  channel: string;
  enabled: boolean;
};

export const NOTIFICATION_CATEGORIES = ['task', 'document', 'employee', 'system'] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  href: string;
  createdAt: string;
  priority: 'high' | 'normal';
};

export type SecurityPolicy = {
  title: string;
  detail: string;
  enabled: boolean;
};

export type Employee = {
  id: string;
  code: string;
  name: string;
  email: string;
  jobTitle: string;
  department: string;
  startDate: string;
  manager: string;
  status: EmployeeStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type EmployeeListItem = Pick<
  Employee,
  'id' | 'code' | 'name' | 'email' | 'jobTitle' | 'department' | 'startDate' | 'status'
>;

export type Task = {
  id: string;
  code: string;
  title: string;
  description: string;
  employeeId: string;
  employeeName: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export type TaskListItem = Pick<
  Task,
  'id' | 'code' | 'title' | 'employeeId' | 'employeeName' | 'dueDate' | 'priority' | 'status'
>;

export type Document = {
  id: string;
  code: string;
  title: string;
  type: DocumentType;
  employeeId: string;
  employeeName: string;
  status: DocumentStatus;
  notes: string;
  fileName: string;
  filePath: string;
  storageBucket: string;
  storageUrl: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
};

export type DocumentListItem = Pick<
  Document,
  | 'id'
  | 'code'
  | 'title'
  | 'type'
  | 'employeeId'
  | 'employeeName'
  | 'status'
  | 'fileName'
  | 'storageUrl'
  | 'uploadedAt'
> & {
  hasFile: boolean;
};

export type ReportKpi = { label: string; value: string; change: string };

export type Report = {
  id: string;
  code: string;
  title: string;
  periodLabel: string;
  summary: string;
  kpis: ReportKpi[];
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
};

export type ReportListItem = Pick<Report, 'id' | 'code' | 'title' | 'periodLabel' | 'status'>;

export type AppSettings = {
  id: string;
  companyName: string;
  tagline: string;
  homeCity: string;
  coordinatorEmail: string;
  theme: string;
  timezone: string;
  weeklyDigest: boolean;
  notificationPrefs: NotificationPref[];
  securityPolicies: SecurityPolicy[];
  integrationNotes: string;
  updatedAt: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  status: TeamMemberStatus;
  createdAt: string;
  updatedAt: string;
};

export type AppRole = {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AppRoleListItem = Pick<
  AppRole,
  'id' | 'code' | 'slug' | 'name' | 'description' | 'permissions' | 'isSystem'
>;

export type UserRoleAssignment = {
  id: string;
  userId: string;
  email: string;
  userName: string;
  roleId: string;
  roleName: string;
  createdAt: string;
  updatedAt: string;
};

export type UserAccess = {
  permissions: string[];
  roleId: string | null;
  roleName: string | null;
  isSuperAdmin: boolean;
  isUnassigned?: boolean;
};
