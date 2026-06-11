'use client';

import { Can } from '@/components/rbac/can';
import { AppLoader, Badge, Button, Card } from '@/components/ui';
import type { DocumentListItem, DocumentStatus, DocumentType, EmployeeListItem } from '@/data/types';
import {
  DOCUMENT_CATEGORY_META,
  DOCUMENT_UPLOAD_TYPES,
  getDocumentStatusMeta,
  getDocumentTypeMeta,
  groupDocumentsByCategory,
} from '@/lib/documents/catalog';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { DocumentDropZone, type UploadStatus } from '@/modules/documents/components/document-drop-zone';
import {
  DocumentActions,
  documentStatusVariant,
} from '@/modules/documents/components/document-actions';
import { DocumentViewerModal } from '@/modules/documents/components/document-viewer-modal';
import {
  deleteDocumentApi,
  fetchDocument,
  fetchDocuments,
  updateDocumentApi,
  uploadDocumentApi,
} from '@/modules/documents/api/client';
import { fetchEmployees } from '@/modules/employees/api/client';
import { FileText, Filter, Search, Upload } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

const DOCUMENT_STATUSES: DocumentStatus[] = ['required', 'submitted', 'approved'];

type DocumentsPanelProps = {
  initialEmployeeId?: string;
};

function formatUploadedAt(value: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function defaultTitleFromFileName(fileName: string) {
  return fileName.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim();
}

function suggestTypeFromTitle(title: string): DocumentType {
  const lower = title.toLowerCase();
  if (lower.includes('w-4') || lower.includes('tax') || lower.includes('withholding')) {
    return 'tax_withholding';
  }
  if (lower.includes('i-9') || lower.includes('identity') || lower.includes('passport')) {
    return 'identity_verification';
  }
  if (lower.includes('handbook')) return 'employee_handbook';
  if (lower.includes('offer') || lower.includes('contract') || lower.includes('agreement')) {
    return 'employment_agreement';
  }
  if (lower.includes('benefit')) return 'benefits_enrollment';
  if (lower.includes('direct deposit') || lower.includes('payroll')) return 'payroll_setup';
  if (lower.includes('training')) return 'training_acknowledgment';
  if (lower.includes('policy')) return 'company_policy';
  return 'other';
}

export function DocumentsPanel({ initialEmployeeId }: DocumentsPanelProps) {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterEmployeeId, setFilterEmployeeId] = useState(initialEmployeeId ?? '');
  const [filterStatus, setFilterStatus] = useState<DocumentStatus | ''>('');

  const [showUpload, setShowUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<DocumentType>('other');
  const [uploadEmployeeId, setUploadEmployeeId] = useState(initialEmployeeId ?? '');
  const [uploadNotes, setUploadNotes] = useState('');
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<DocumentType>('other');
  const [editStatus, setEditStatus] = useState<DocumentStatus>('submitted');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [viewerId, setViewerId] = useState<string | null>(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const { documents: data } = await fetchDocuments({
        employeeId: filterEmployeeId || undefined,
        status: filterStatus || undefined,
        search: search.trim() || undefined,
      });
      setDocuments(data);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  }, [filterEmployeeId, filterStatus, search]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    fetchEmployees()
      .then(({ employees: data }) => setEmployees(data))
      .catch(() => setEmployees([]));
  }, []);

  useEffect(() => {
    if (initialEmployeeId) {
      setFilterEmployeeId(initialEmployeeId);
      setUploadEmployeeId(initialEmployeeId);
    }
  }, [initialEmployeeId]);

  const filteredDocuments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.employeeName.toLowerCase().includes(q) ||
        doc.code.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        getDocumentTypeMeta(doc.type).label.toLowerCase().includes(q),
    );
  }, [documents, search]);

  const groupedDocuments = useMemo(
    () => groupDocumentsByCategory(filteredDocuments),
    [filteredDocuments],
  );

  const stats = useMemo(() => {
    return {
      total: filteredDocuments.length,
      awaiting: filteredDocuments.filter((d) => d.status === 'required').length,
      pending: filteredDocuments.filter((d) => d.status === 'submitted').length,
      approved: filteredDocuments.filter((d) => d.status === 'approved').length,
      withFiles: filteredDocuments.filter((d) => d.hasFile).length,
    };
  }, [filteredDocuments]);

  const resetUploadForm = () => {
    setSelectedFile(null);
    setUploadTitle('');
    setUploadType('other');
    setUploadEmployeeId(filterEmployeeId || employees[0]?.id || '');
    setUploadNotes('');
    setUploadStatus('idle');
    setUploadMessage(null);
  };

  const handleFileSelected = (file: File) => {
    const title = defaultTitleFromFileName(file.name);
    setSelectedFile(file);
    setUploadTitle(title);
    setUploadType(suggestTypeFromTitle(title));
    setUploadEmployeeId(filterEmployeeId || uploadEmployeeId || employees[0]?.id || '');
    setUploadStatus('ready');
    setUploadMessage(null);
    setShowUpload(true);
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadTitle.trim()) return;
    if (!uploadEmployeeId) {
      setUploadStatus('error');
      setUploadMessage('Please assign this document to an employee.');
      return;
    }

    setUploadStatus('uploading');
    setUploadMessage(null);

    try {
      const employee = employees.find((item) => item.id === uploadEmployeeId);
      await uploadDocumentApi(selectedFile, {
        title: uploadTitle.trim(),
        type: uploadType,
        employeeId: uploadEmployeeId,
        employeeName: employee?.name ?? '',
        status: 'submitted',
        notes: uploadNotes.trim(),
      });

      setUploadStatus('success');
      setUploadMessage(`"${selectedFile.name}" uploaded and linked to ${employee?.name ?? 'employee'}.`);
      setSelectedFile(null);
      await loadDocuments();

      window.setTimeout(() => {
        resetUploadForm();
        setShowUpload(false);
      }, 2500);
    } catch (err) {
      setUploadStatus('error');
      setUploadMessage(err instanceof Error ? err.message : 'Failed to upload document.');
    }
  };

  const startEdit = async (document: DocumentListItem) => {
    setEditingId(document.id);
    setEditTitle(document.title);
    setEditType(document.type);
    setEditStatus(document.status);
    setEditNotes('');
    try {
      const { document: full } = await fetchDocument(document.id);
      setEditNotes(full.notes);
    } catch {
      // Title and status remain editable
    }
  };

  const handleUpdate = async (id: string) => {
    setSaving(true);
    setListError(null);
    try {
      await updateDocumentApi(id, {
        title: editTitle.trim(),
        type: editType,
        status: editStatus,
        notes: editNotes.trim() || undefined,
      });
      setEditingId(null);
      await loadDocuments();
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to update document.');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (document: DocumentListItem) => {
    setSaving(true);
    setListError(null);
    try {
      await updateDocumentApi(document.id, { status: 'approved' });
      await loadDocuments();
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to approve document.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (document: DocumentListItem) => {
    const confirmed = window.confirm(`Delete "${document.title}"? This cannot be undone.`);
    if (!confirmed) return;

    setSaving(true);
    setListError(null);
    try {
      await deleteDocumentApi(document.id);
      await loadDocuments();
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Failed to delete document.');
    } finally {
      setSaving(false);
    }
  };

  const selectedEmployee = employees.find((e) => e.id === filterEmployeeId);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total documents', value: stats.total },
          { label: 'Awaiting submission', value: stats.awaiting },
          { label: 'Pending review', value: stats.pending },
          { label: 'Approved', value: stats.approved },
          { label: 'Files on record', value: stats.withFiles },
        ].map((stat) => (
          <Card key={stat.label} padding="md" className="bg-canvas-muted/30">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{stat.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">{stat.value}</p>
          </Card>
        ))}
      </div>

      <Card padding="lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Employee document library</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Organize onboarding files by purpose — identity verification, tax forms, employment
              agreements, policies, and more. Each upload is stored in Firebase Storage with a URL
              saved to the employee record.
            </p>
          </div>
          <Can permission={PERMISSIONS.DOCUMENTS_CREATE}>
            <Button type="button" variant={showUpload ? 'secondary' : 'primary'} onClick={() => setShowUpload((v) => !v)}>
              <Upload className="h-4 w-4" />
              {showUpload ? 'Hide upload' : 'Upload document'}
            </Button>
          </Can>
        </div>

        <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,1fr)_12rem_12rem]">
          <label className="relative block">
            <span className="sr-only">Search documents</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, employee, type, or code…"
              className="enterprise-input pl-9"
            />
          </label>
          <select
            value={filterEmployeeId}
            onChange={(e) => setFilterEmployeeId(e.target.value)}
            className="enterprise-input"
            aria-label="Filter by employee"
          >
            <option value="">All employees</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as DocumentStatus | '')}
            className="enterprise-input"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {DOCUMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {getDocumentStatusMeta(status).label}
              </option>
            ))}
          </select>
        </div>

        {selectedEmployee ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Filter className="h-4 w-4" />
            Showing documents for{' '}
            <Link href={`/employees/${selectedEmployee.id}`} className="font-medium text-primary hover:underline">
              {selectedEmployee.name}
            </Link>
          </p>
        ) : null}
      </Card>

      {showUpload ? (
        <Can permission={PERMISSIONS.DOCUMENTS_CREATE}>
          <Card padding="lg">
            <h3 className="font-semibold text-foreground">Upload employee document</h3>
            <p className="mt-1 text-sm text-muted">
              PDF files are stored in your dedicated Firebase Storage bucket. The storage URL is
              saved on the document record in Firestore.
            </p>

            <div className="mt-6">
              <DocumentDropZone
                disabled={uploadStatus === 'uploading'}
                selectedFile={selectedFile}
                uploadStatus={uploadStatus}
                statusMessage={uploadMessage}
                onFileSelected={handleFileSelected}
                onClear={resetUploadForm}
              />
            </div>

            {selectedFile && uploadStatus === 'ready' ? (
              <div className="mt-6 space-y-4 border-t border-border/70 pt-6">
                <p className="text-sm font-medium text-foreground">Document details</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="upload-title" className="text-sm font-medium text-foreground">
                      Document title
                    </label>
                    <input
                      id="upload-title"
                      value={uploadTitle}
                      onChange={(e) => {
                        setUploadTitle(e.target.value);
                        setUploadType(suggestTypeFromTitle(e.target.value));
                      }}
                      className="enterprise-input"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="upload-type" className="text-sm font-medium text-foreground">
                      Document purpose
                    </label>
                    <select
                      id="upload-type"
                      value={uploadType}
                      onChange={(e) => setUploadType(e.target.value as DocumentType)}
                      className="enterprise-input"
                    >
                      {DOCUMENT_UPLOAD_TYPES.map((type) => {
                        const meta = getDocumentTypeMeta(type);
                        return (
                          <option key={type} value={type}>
                            {meta.label}
                          </option>
                        );
                      })}
                    </select>
                    <p className="text-xs text-muted">{getDocumentTypeMeta(uploadType).purpose}</p>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="upload-employee" className="text-sm font-medium text-foreground">
                      Employee <span className="text-danger">*</span>
                    </label>
                    <select
                      id="upload-employee"
                      value={uploadEmployeeId}
                      onChange={(e) => setUploadEmployeeId(e.target.value)}
                      className="enterprise-input"
                      required
                    >
                      <option value="">Select employee…</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="upload-notes" className="text-sm font-medium text-foreground">
                      Reviewer notes
                    </label>
                    <textarea
                      id="upload-notes"
                      rows={3}
                      value={uploadNotes}
                      onChange={(e) => setUploadNotes(e.target.value)}
                      className="enterprise-input min-h-[80px] resize-y py-2.5"
                      placeholder="Optional context for HR reviewers"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    disabled={!uploadTitle.trim() || !uploadEmployeeId}
                    onClick={() => void handleUpload()}
                  >
                    Save to Firebase Storage
                  </Button>
                  <Button type="button" variant="secondary" onClick={resetUploadForm}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : null}
          </Card>
        </Can>
      ) : null}

      {listError ? <p className="text-sm text-danger">{listError}</p> : null}

      {loading ? (
        <AppLoader variant="section" className="py-12" />
      ) : filteredDocuments.length === 0 ? (
        <Card padding="lg" className="text-center">
          <FileText className="mx-auto h-10 w-10 text-muted" strokeWidth={1.5} />
          <p className="mt-4 font-medium text-foreground">No documents found</p>
          <p className="mt-1 text-sm text-muted">
            {search || filterEmployeeId || filterStatus
              ? 'Try adjusting your filters or upload a new document.'
              : 'Upload a PDF to start building your employee document library.'}
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {groupedDocuments.map((group) => (
            <section key={group.category}>
              <div className="mb-4">
                <h3 className="text-base font-semibold text-foreground">{group.meta.label}</h3>
                <p className="text-sm text-muted">{group.meta.description}</p>
              </div>

              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[56rem] text-left text-sm">
                    <thead className="border-b border-border bg-canvas-muted/50 text-xs uppercase tracking-wide text-muted">
                      <tr>
                        <th className="px-4 py-3 font-medium">Document</th>
                        <th className="px-4 py-3 font-medium">Employee</th>
                        <th className="px-4 py-3 font-medium">Purpose</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Uploaded</th>
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {group.items.map((doc) => {
                        const typeMeta = getDocumentTypeMeta(doc.type);
                        const statusMeta = getDocumentStatusMeta(doc.status);

                        return (
                          <tr key={doc.id} className="bg-surface/40 transition-colors hover:bg-hover/40">
                            <td className="px-4 py-4 align-top">
                              {editingId === doc.id ? (
                                <div className="space-y-2">
                                  <input
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="enterprise-input"
                                  />
                                  <select
                                    value={editType}
                                    onChange={(e) => setEditType(e.target.value as DocumentType)}
                                    className="enterprise-input"
                                  >
                                    {DOCUMENT_UPLOAD_TYPES.map((type) => (
                                      <option key={type} value={type}>
                                        {getDocumentTypeMeta(type).label}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={editStatus}
                                    onChange={(e) => setEditStatus(e.target.value as DocumentStatus)}
                                    className="enterprise-input"
                                  >
                                    {DOCUMENT_STATUSES.map((status) => (
                                      <option key={status} value={status}>
                                        {getDocumentStatusMeta(status).label}
                                      </option>
                                    ))}
                                  </select>
                                  <textarea
                                    rows={2}
                                    value={editNotes}
                                    onChange={(e) => setEditNotes(e.target.value)}
                                    className="enterprise-input resize-y py-2.5"
                                  />
                                  <div className="flex gap-2">
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={saving}
                                      onClick={() => void handleUpdate(doc.id)}
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => setEditingId(null)}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <p className="font-medium text-foreground">{doc.title}</p>
                                  <p className="mt-0.5 font-mono text-[11px] text-muted">{doc.code}</p>
                                  <p className="mt-1 text-xs text-muted">
                                    {doc.fileName || 'No file attached'}
                                  </p>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-4 align-top">
                              {doc.employeeId ? (
                                <Link
                                  href={`/employees/${doc.employeeId}`}
                                  className="font-medium text-primary hover:underline"
                                >
                                  {doc.employeeName || 'View employee'}
                                </Link>
                              ) : (
                                <span className="text-muted">Unassigned</span>
                              )}
                            </td>
                            <td className="px-4 py-4 align-top">
                              <p className="font-medium text-foreground">{typeMeta.shortLabel}</p>
                              <p className="mt-0.5 text-xs text-muted">{typeMeta.purpose}</p>
                            </td>
                            <td className="px-4 py-4 align-top">
                              <Badge variant={documentStatusVariant(doc.status)}>{statusMeta.label}</Badge>
                              <p className="mt-1 text-xs text-muted">{statusMeta.description}</p>
                            </td>
                            <td className="px-4 py-4 align-top text-muted">
                              {formatUploadedAt(doc.uploadedAt)}
                            </td>
                            <td className="px-4 py-4 align-top">
                              {editingId !== doc.id ? (
                                <DocumentActions
                                  document={doc}
                                  saving={saving}
                                  onView={(item) => setViewerId(item.id)}
                                  onEdit={(item) => void startEdit(item)}
                                  onDelete={(item) => void handleDelete(item)}
                                  onApprove={(item) => void handleApprove(item)}
                                />
                              ) : null}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </section>
          ))}
        </div>
      )}

      <Card padding="md" className="bg-canvas-muted/20">
        <p className="text-xs text-muted">
          Document categories:{' '}
          {Object.values(DOCUMENT_CATEGORY_META)
            .sort((a, b) => a.order - b.order)
            .map((c) => c.label)
            .join(' · ')}
        </p>
      </Card>

      <DocumentViewerModal documentId={viewerId} onClose={() => setViewerId(null)} />
    </div>
  );
}
