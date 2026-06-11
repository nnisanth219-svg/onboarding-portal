'use client';

import { AppLoader, Button, Modal } from '@/components/ui';
import type { Document } from '@/data/types';
import { getDocumentStatusMeta, getDocumentTypeMeta } from '@/lib/documents/catalog';
import { fetchDocument, documentDownloadUrl } from '@/modules/documents/api/client';
import { Download, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type DocumentViewerModalProps = {
  documentId: string | null;
  onClose: () => void;
};

function formatFileSize(bytes: number) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentViewerModal({ documentId, onClose }: DocumentViewerModalProps) {
  const [document, setDocument] = useState<Document | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocument = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDocument(documentId);
      setDocument(result.document);
      setDownloadUrl(result.downloadUrl);
      if (!result.downloadUrl) {
        setError('This document has no uploaded file to preview.');
      }
    } catch (err) {
      setDocument(null);
      setDownloadUrl(null);
      setError(err instanceof Error ? err.message : 'Failed to load document.');
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    if (!documentId) {
      setDocument(null);
      setDownloadUrl(null);
      setError(null);
      return;
    }
    void loadDocument();
  }, [documentId, loadDocument]);

  const typeMeta = document ? getDocumentTypeMeta(document.type) : null;
  const statusMeta = document ? getDocumentStatusMeta(document.status) : null;

  return (
    <Modal
      open={Boolean(documentId)}
      onClose={onClose}
      size="full"
      title={document?.title ?? 'Document preview'}
      description={
        document
          ? `${typeMeta?.label ?? 'Document'} · ${document.employeeName || 'Unassigned employee'}`
          : 'Loading document details…'
      }
      footer={
        document ? (
          <>
            {downloadUrl ? (
              <a
                href={documentDownloadUrl(document.id)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2"
              >
                <Button variant="secondary" type="button">
                  <Download className="h-4 w-4" />
                  Download PDF
                </Button>
              </a>
            ) : null}
            {document.storageUrl ? (
              <a href={document.storageUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                <Button variant="ghost" type="button">
                  <ExternalLink className="h-4 w-4" />
                  Storage reference
                </Button>
              </a>
            ) : null}
            <Button variant="primary" type="button" onClick={onClose}>
              Close
            </Button>
          </>
        ) : (
          <Button variant="primary" type="button" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      {loading ? (
        <div className="flex min-h-[24rem] items-center justify-center">
          <AppLoader variant="section" />
        </div>
      ) : error && !downloadUrl ? (
        <div className="flex min-h-[16rem] flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm text-danger">{error}</p>
          <Button variant="secondary" type="button" onClick={() => void loadDocument()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {document ? (
            <dl className="grid gap-3 rounded-xl border border-border/70 bg-canvas-muted/40 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Purpose</dt>
                <dd className="mt-0.5 text-foreground">{typeMeta?.purpose}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Review status</dt>
                <dd className="mt-0.5 text-foreground">{statusMeta?.label}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">File</dt>
                <dd className="mt-0.5 text-foreground">{document.fileName || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Size</dt>
                <dd className="mt-0.5 text-foreground">{formatFileSize(document.fileSize)}</dd>
              </div>
              {document.notes ? (
                <div className="sm:col-span-2 lg:col-span-4">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted">Notes</dt>
                  <dd className="mt-0.5 text-foreground">{document.notes}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          {downloadUrl ? (
            <div className="overflow-hidden rounded-xl border border-border bg-canvas-muted/30">
              <iframe
                title={document?.title ?? 'Document preview'}
                src={downloadUrl}
                className="h-[min(70vh,42rem)] w-full bg-white"
              />
            </div>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
