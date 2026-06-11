import type { DocumentStatus, DocumentType } from '@/data/types';

export type DocumentCategory =
  | 'compliance'
  | 'tax_payroll'
  | 'employment'
  | 'policies'
  | 'benefits'
  | 'training'
  | 'other';

export type DocumentTypeMeta = {
  label: string;
  shortLabel: string;
  description: string;
  category: DocumentCategory;
  purpose: string;
  examples: string;
};

export const DOCUMENT_CATEGORY_META: Record<
  DocumentCategory,
  { label: string; description: string; order: number }
> = {
  compliance: {
    label: 'Identity & Compliance',
    description: 'Government ID and work eligibility verification required for legal onboarding.',
    order: 1,
  },
  tax_payroll: {
    label: 'Tax & Payroll',
    description: 'Withholding elections and payroll setup forms for accurate compensation.',
    order: 2,
  },
  employment: {
    label: 'Employment Agreements',
    description: 'Signed offer letters, contracts, and role-specific employment terms.',
    order: 3,
  },
  policies: {
    label: 'Company Policies',
    description: 'Handbooks and policy acknowledgments employees must review and accept.',
    order: 4,
  },
  benefits: {
    label: 'Benefits Enrollment',
    description: 'Health, retirement, and ancillary benefit election documents.',
    order: 5,
  },
  training: {
    label: 'Training & Certifications',
    description: 'Required training completions and compliance acknowledgments.',
    order: 6,
  },
  other: {
    label: 'Other Documents',
    description: 'Additional onboarding files that do not fit a standard category.',
    order: 7,
  },
};

export const DOCUMENT_TYPE_META: Record<DocumentType, DocumentTypeMeta> = {
  identity_verification: {
    label: 'Identity & Work Eligibility',
    shortLabel: 'I-9 / ID',
    description: 'Proof of identity and authorization to work in the United States.',
    category: 'compliance',
    purpose: 'Verify employee identity and work eligibility (e.g. I-9, government ID).',
    examples: 'I-9, passport, driver license, work permit',
  },
  tax_withholding: {
    label: 'Tax Withholding Form',
    shortLabel: 'W-4',
    description: 'Federal and state income tax withholding elections.',
    category: 'tax_payroll',
    purpose: 'Capture tax withholding preferences for payroll processing.',
    examples: 'W-4, state tax withholding form',
  },
  payroll_setup: {
    label: 'Payroll & Direct Deposit',
    shortLabel: 'Payroll',
    description: 'Banking and payroll configuration for salary payments.',
    category: 'tax_payroll',
    purpose: 'Set up direct deposit and payroll-related employee information.',
    examples: 'Direct deposit authorization, payroll enrollment',
  },
  employment_agreement: {
    label: 'Employment Agreement',
    shortLabel: 'Contract',
    description: 'Signed offer letter or employment contract.',
    category: 'employment',
    purpose: 'Formalize terms of employment between the company and the employee.',
    examples: 'Offer letter, employment contract, NDA',
  },
  employee_handbook: {
    label: 'Employee Handbook',
    shortLabel: 'Handbook',
    description: 'Company handbook acknowledgment and policy overview.',
    category: 'policies',
    purpose: 'Confirm the employee has received and acknowledged the handbook.',
    examples: 'Employee handbook, code of conduct acknowledgment',
  },
  company_policy: {
    label: 'Company Policy',
    shortLabel: 'Policy',
    description: 'Standalone policy document requiring employee acknowledgment.',
    category: 'policies',
    purpose: 'Document acceptance of a specific company policy.',
    examples: 'Remote work policy, security policy, PTO policy',
  },
  benefits_enrollment: {
    label: 'Benefits Enrollment',
    shortLabel: 'Benefits',
    description: 'Health, dental, vision, or retirement benefit elections.',
    category: 'benefits',
    purpose: 'Record benefit plan selections during onboarding.',
    examples: 'Medical enrollment, 401(k) election, FSA form',
  },
  training_acknowledgment: {
    label: 'Training Acknowledgment',
    shortLabel: 'Training',
    description: 'Proof of completed mandatory training or certification.',
    category: 'training',
    purpose: 'Confirm completion of required onboarding or compliance training.',
    examples: 'Security training, harassment prevention, safety certification',
  },
  policy: {
    label: 'Company Policy',
    shortLabel: 'Policy',
    description: 'Standalone policy document requiring employee acknowledgment.',
    category: 'policies',
    purpose: 'Document acceptance of a specific company policy.',
    examples: 'Remote work policy, security policy',
  },
  handbook: {
    label: 'Employee Handbook',
    shortLabel: 'Handbook',
    description: 'Company handbook acknowledgment and policy overview.',
    category: 'policies',
    purpose: 'Confirm the employee has received and acknowledged the handbook.',
    examples: 'Employee handbook',
  },
  tax_form: {
    label: 'Tax Withholding Form',
    shortLabel: 'Tax form',
    description: 'Federal and state income tax withholding elections.',
    category: 'tax_payroll',
    purpose: 'Capture tax withholding preferences for payroll processing.',
    examples: 'W-4, state tax form',
  },
  contract: {
    label: 'Employment Agreement',
    shortLabel: 'Contract',
    description: 'Signed offer letter or employment contract.',
    category: 'employment',
    purpose: 'Formalize terms of employment between the company and the employee.',
    examples: 'Offer letter, employment contract',
  },
  other: {
    label: 'Other Document',
    shortLabel: 'Other',
    description: 'General onboarding document.',
    category: 'other',
    purpose: 'Miscellaneous employee document collected during onboarding.',
    examples: 'Supporting files, custom HR forms',
  },
};

export const DOCUMENT_UPLOAD_TYPES: DocumentType[] = [
  'identity_verification',
  'tax_withholding',
  'payroll_setup',
  'employment_agreement',
  'employee_handbook',
  'company_policy',
  'benefits_enrollment',
  'training_acknowledgment',
  'other',
];

export const DOCUMENT_STATUS_META: Record<
  DocumentStatus,
  { label: string; description: string; variant: 'warning' | 'primary' | 'success' }
> = {
  required: {
    label: 'Awaiting submission',
    description: 'Employee has not yet submitted this document.',
    variant: 'warning',
  },
  submitted: {
    label: 'Pending review',
    description: 'Submitted and waiting for HR or supervisor approval.',
    variant: 'primary',
  },
  approved: {
    label: 'Approved',
    description: 'Reviewed and accepted by HR or an authorized reviewer.',
    variant: 'success',
  },
};

export function getDocumentTypeMeta(type: DocumentType): DocumentTypeMeta {
  return DOCUMENT_TYPE_META[type] ?? DOCUMENT_TYPE_META.other;
}

export function getDocumentCategory(type: DocumentType): DocumentCategory {
  return getDocumentTypeMeta(type).category;
}

export function getDocumentStatusMeta(status: DocumentStatus) {
  return DOCUMENT_STATUS_META[status] ?? DOCUMENT_STATUS_META.required;
}

export function groupDocumentsByCategory<T extends { type: DocumentType }>(
  items: T[],
): { category: DocumentCategory; meta: (typeof DOCUMENT_CATEGORY_META)[DocumentCategory]; items: T[] }[] {
  const grouped = new Map<DocumentCategory, T[]>();

  for (const item of items) {
    const category = getDocumentCategory(item.type);
    const list = grouped.get(category) ?? [];
    list.push(item);
    grouped.set(category, list);
  }

  return [...grouped.entries()]
    .map(([category, categoryItems]) => ({
      category,
      meta: DOCUMENT_CATEGORY_META[category],
      items: categoryItems,
    }))
    .sort((a, b) => a.meta.order - b.meta.order);
}
