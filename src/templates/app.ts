export type TemplateFieldType = 'string' | 'number' | 'boolean' | 'timestamp' | 'reference';

export type TemplateField = {
  key: string;
  label: string;
  type: TemplateFieldType;
  required?: boolean;
  refTable?: string;
};

export type TemplateTable = {
  key: string;
  label: string;
  order: number;
  fields: TemplateField[];
};

export const appTemplate = {
  key: 'eop',
  label: 'Employee Onboarding Portal',
  tables: [
    {
      key: 'users',
      label: 'Users',
      order: 10,
      fields: [
        { key: 'displayName', label: 'Name', type: 'string', required: true },
        { key: 'email', label: 'Email', type: 'string', required: true },
        { key: 'createdAt', label: 'Created', type: 'timestamp', required: true },
        { key: 'updatedAt', label: 'Updated', type: 'timestamp', required: true },
      ],
    },
    {
      key: 'employees',
      label: 'Employees',
      order: 20,
      fields: [
        { key: 'code', label: 'Code', type: 'string', required: true },
        { key: 'name', label: 'Name', type: 'string', required: true },
        { key: 'email', label: 'Email', type: 'string', required: true },
        { key: 'status', label: 'Status', type: 'string', required: true },
      ],
    },
    {
      key: 'tasks',
      label: 'Onboarding Tasks',
      order: 30,
      fields: [
        { key: 'code', label: 'Code', type: 'string', required: true },
        { key: 'title', label: 'Title', type: 'string', required: true },
        { key: 'status', label: 'Status', type: 'string', required: true },
      ],
    },
    {
      key: 'documents',
      label: 'Documents',
      order: 40,
      fields: [
        { key: 'code', label: 'Code', type: 'string', required: true },
        { key: 'title', label: 'Title', type: 'string', required: true },
        { key: 'type', label: 'Document type', type: 'string', required: true },
        { key: 'employeeId', label: 'Employee ID', type: 'string', required: false },
        { key: 'employeeName', label: 'Employee name', type: 'string', required: false },
        { key: 'status', label: 'Status', type: 'string', required: true },
        { key: 'filePath', label: 'Storage path', type: 'string', required: false },
        { key: 'storageBucket', label: 'Storage bucket', type: 'string', required: false },
        { key: 'storageUrl', label: 'Storage URL', type: 'string', required: false },
      ],
    },
    {
      key: 'reports',
      label: 'Reports',
      order: 50,
      fields: [
        { key: 'code', label: 'Code', type: 'string', required: true },
        { key: 'title', label: 'Title', type: 'string', required: true },
        { key: 'status', label: 'Status', type: 'string', required: true },
      ],
    },
    {
      key: 'app_settings',
      label: 'Settings',
      order: 60,
      fields: [{ key: 'companyName', label: 'Company', type: 'string', required: true }],
    },
    {
      key: 'team_members',
      label: 'Team',
      order: 70,
      fields: [
        { key: 'name', label: 'Name', type: 'string', required: true },
        { key: 'role', label: 'Role', type: 'string', required: true },
      ],
    },
    {
      key: 'roles',
      label: 'Roles',
      order: 80,
      fields: [
        { key: 'code', label: 'Code', type: 'string', required: true },
        { key: 'name', label: 'Name', type: 'string', required: true },
        { key: 'slug', label: 'Slug', type: 'string', required: true },
      ],
    },
    {
      key: 'user_role_assignments',
      label: 'User Role Assignments',
      order: 90,
      fields: [
        { key: 'email', label: 'Email', type: 'string', required: true },
        { key: 'roleId', label: 'Role', type: 'reference', refTable: 'roles', required: true },
      ],
    },
  ],
} as const;
