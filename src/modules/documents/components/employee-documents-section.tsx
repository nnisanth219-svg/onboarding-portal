'use client';

import { AppLoader, Badge, Card } from '@/components/ui';
import type { DocumentListItem } from '@/data/types';
import {
  getDocumentStatusMeta,
  getDocumentTypeMeta,
  groupDocumentsByCategory,
} from '@/lib/documents/catalog';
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
} from '@/modules/documents/api/client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type EmployeeDocumentsSectionProps = {
  employeeId: string;
  employeeName?: string;
  title?: string;
  showViewAllLink?: boolean;
  compact?: boolean;
  onDocumentsChange?: (documents: DocumentListItem[]) => void;
};

function formatUploadedAt(value: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function EmployeeDocumentsSection({
  employeeId,
  employeeName,
  title = 'Employee documents',
  showViewAllLink = true,
  compact = false,
  onDocumentsChange,
}: EmployeeDocumentsSectionProps) {
  const [documents, setDocuments] = useState<DocumentListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const loadDocuments = useCallback(async () => {
    if (!employeeId) {
      setDocuments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { documents: data } = await fetchDocuments({ employeeId });
      setDocuments(data);
      onDocumentsChange?.(data);
    } catch (err) {
      setDocuments([]);
      setError(err instanceof Error ? err.message : 'Failed to load documents.');
    } finally {
      setLoading(false);
    }
  }, [employeeId, onDocumentsChange]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleApprove = async (document: DocumentListItem) => {
    setSaving(true);
    setError(null);
    try {
      await updateDocumentApi(document.id, { status: 'approved' });
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve document.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (document: DocumentListItem) => {
    const confirmed = window.confirm(`Delete "${document.title}"? This cannot be undone.`);
    if (!confirmed) return;

    setSaving(true);
    setError(null);
    try {
      await deleteDocumentApi(document.id);
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = async (document: DocumentListItem) => {
    setEditingId(document.id);
    setEditTitle(document.title);
    setEditNotes('');
    try {
      const { document: full } = await fetchDocument(document.id);
      setEditNotes(full.notes);
    } catch {
      // Title remains editable
    }
  };

  const handleSaveEdit = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      await updateDocumentApi(id, {
        title: editTitle.trim(),
        notes: editNotes.trim() || undefined,
      });
      setEditingId(null);
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update document.');
    } finally {
      setSaving(false);
    }
  };

  const grouped = groupDocumentsByCategory(documents);
  const viewAllHref = `/tasks?view=documents&employeeId=${encodeURIComponent(employeeId)}`;

  return (
    <>
      <Card padding={compact ? 'md' : 'lg'}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-foreground">{title}</h3>
            {employeeName ? (
              <p className="mt-1 text-sm text-muted">
                Onboarding files collected for {employeeName}
              </p>
            ) : null}
          </div>
          {showViewAllLink ? (
            <Link href={viewAllHref} className="text-sm font-medium text-primary hover:underline">
              Manage all documents
            </Link>
          ) : null}
        </div>

        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

        {loading ? (
          <div className="mt-6">
            <AppLoader variant="section" className="py-6" />
          </div>
        ) : documents.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No documents on file for this employee yet.</p>
        ) : (
          <div className="mt-6 space-y-6">
            {grouped.map((group) => (
              <section key={group.category}>
                <div className="mb-3">
                  <h4 className="text-sm font-semibold text-foreground">{group.meta.label}</h4>
                  <p className="text-xs text-muted">{group.meta.description}</p>
                </div>

                <div className="space-y-3">
                  {group.items.map((doc) => {
                    const typeMeta = getDocumentTypeMeta(doc.type);
                    const statusMeta = getDocumentStatusMeta(doc.status);

                    return (
                      <div
                        key={doc.id}
                        className="rounded-xl border border-border/80 bg-surface/50 p-4 transition-colors hover:border-border"
                      >
                        {editingId === doc.id ? (
                          <div className="space-y-3">
                            <input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="enterprise-input"
                            />
                            <textarea
                              rows={2}
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              className="enterprise-input resize-y py-2.5"
                              placeholder="Reviewer notes"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => void handleSaveEdit(doc.id)}
                                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-medium text-foreground">{doc.title}</p>
                                  <Badge variant="muted" className="font-mono text-[10px]">
                                    {doc.code}
                                  </Badge>
                                </div>
                                <p className="mt-1 text-sm text-muted">{typeMeta.label}</p>
                                <p className="mt-0.5 text-xs text-muted">{typeMeta.purpose}</p>
                                <p className="mt-2 text-xs text-muted">
                                  {doc.fileName ? `${doc.fileName} · ` : ''}
                                  Uploaded {formatUploadedAt(doc.uploadedAt)}
                                </p>
                              </div>
                              <Badge variant={documentStatusVariant(doc.status)}>{statusMeta.label}</Badge>
                            </div>
                            <div className="mt-4 border-t border-border/70 pt-3">
                              <DocumentActions
                                document={doc}
                                compact={compact}
                                saving={saving}
                                onView={(item) => setViewerId(item.id)}
                                onEdit={(item) => void startEdit(item)}
                                onDelete={(item) => void handleDelete(item)}
                                onApprove={(item) => void handleApprove(item)}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </Card>

      <DocumentViewerModal documentId={viewerId} onClose={() => setViewerId(null)} />
    </>
  );
}
