'use client';

import { Can } from '@/components/rbac/can';
import type { DocumentListItem, DocumentStatus } from '@/data/types';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { documentDownloadUrl } from '@/modules/documents/api/client';
import { CheckCircle2, Download, Eye, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type DocumentActionsProps = {
  document: DocumentListItem;
  compact?: boolean;
  saving?: boolean;
  onView?: (document: DocumentListItem) => void;
  onEdit?: (document: DocumentListItem) => void;
  onDelete?: (document: DocumentListItem) => void;
  onApprove?: (document: DocumentListItem) => void;
};

const actionClass =
  'inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors';

export function DocumentActions({
  document,
  compact = false,
  saving = false,
  onView,
  onEdit,
  onDelete,
  onApprove,
}: DocumentActionsProps) {
  const showApprove = document.status !== 'approved' && document.hasFile;

  return (
    <div className={cn('flex flex-wrap gap-2', compact && 'gap-1.5')}>
      {document.hasFile ? (
        <Can permission={PERMISSIONS.DOCUMENTS_VIEW}>
          <button
            type="button"
            onClick={() => onView?.(document)}
            className={cn(actionClass, 'text-foreground hover:bg-hover')}
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </button>
          <a
            href={documentDownloadUrl(document.id)}
            target="_blank"
            rel="noreferrer"
            className={cn(actionClass, 'text-foreground hover:bg-hover')}
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </a>
        </Can>
      ) : (
        <span className="text-xs text-muted">No file uploaded</span>
      )}

      <Can permission={PERMISSIONS.DOCUMENTS_EDIT}>
        {showApprove && onApprove ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => onApprove(document)}
            className={cn(actionClass, 'border-success/30 text-success hover:bg-success/5')}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approve
          </button>
        ) : null}
        {onEdit ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => onEdit(document)}
            className={cn(actionClass, 'text-foreground hover:bg-hover')}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        ) : null}
      </Can>

      <Can permission={PERMISSIONS.DOCUMENTS_DELETE}>
        {onDelete ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => onDelete(document)}
            className={cn(actionClass, 'text-danger hover:bg-danger/5')}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        ) : null}
      </Can>
    </div>
  );
}

export function documentStatusVariant(status: DocumentStatus): 'warning' | 'primary' | 'success' {
  if (status === 'approved') return 'success';
  if (status === 'submitted') return 'primary';
  return 'warning';
}
