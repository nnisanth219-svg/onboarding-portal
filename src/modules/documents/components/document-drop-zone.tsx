'use client';

import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import {
  isPdfFile,
  MAX_DOCUMENT_FILE_SIZE,
} from '@/lib/validation/documents';
import { AlertCircle, CheckCircle2, FileText, Loader2, Upload, X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';

export type UploadStatus = 'idle' | 'ready' | 'uploading' | 'success' | 'error';

type DocumentDropZoneProps = {
  disabled?: boolean;
  onFileSelected: (file: File) => void;
  onClear?: () => void;
  selectedFile: File | null;
  uploadStatus: UploadStatus;
  statusMessage?: string | null;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validatePdfFile(file: File): string | null {
  if (!isPdfFile(file)) {
    return 'Only PDF files are supported.';
  }
  if (file.size > MAX_DOCUMENT_FILE_SIZE) {
    return 'File exceeds the 10MB upload limit.';
  }
  return null;
}

export function DocumentDropZone({
  disabled = false,
  onFileSelected,
  onClear,
  selectedFile,
  uploadStatus,
  statusMessage,
}: DocumentDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const acceptFile = useCallback(
    (file: File | undefined) => {
      if (!file || disabled) return;
      const validationError = validatePdfFile(file);
      if (validationError) {
        setLocalError(validationError);
        return;
      }
      setLocalError(null);
      onFileSelected(file);
    },
    [disabled, onFileSelected],
  );

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    setIsDragActive(true);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    setIsDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget as Node)) return;
    setIsDragActive(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    acceptFile(file);
  };

  const handleBrowse = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const showSelected = selectedFile && uploadStatus !== 'success';

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          acceptFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleBrowse();
          }
        }}
        onClick={() => {
          if (!showSelected) handleBrowse();
        }}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200',
          disabled && 'cursor-not-allowed opacity-60',
          !disabled && !showSelected && 'cursor-pointer',
          isDragActive
            ? 'border-primary bg-primary-soft/80 shadow-sm ring-2 ring-primary/20'
            : showSelected
              ? 'border-primary/30 bg-primary-soft/20'
              : 'border-border bg-hover/30 hover:border-primary/30 hover:bg-primary-soft/30',
        )}
      >
        {isDragActive ? (
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-primary/5" aria-hidden />
        ) : null}

        {uploadStatus === 'uploading' ? (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-primary" strokeWidth={1.75} />
            <p className="mt-4 font-medium text-foreground">Uploading document…</p>
            <p className="mt-1 text-sm text-muted">Saving file to Firebase Storage</p>
          </>
        ) : showSelected ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-surface shadow-xs">
              <FileText className="h-6 w-6 text-primary" strokeWidth={1.75} />
            </div>
            <p className="mt-4 font-medium text-foreground">{selectedFile.name}</p>
            <p className="mt-1 text-sm text-muted">{formatFileSize(selectedFile.size)} · PDF ready to upload</p>
            {onClear ? (
              <Button
                className="mt-4"
                variant="secondary"
                type="button"
                disabled={disabled}
                onClick={(event) => {
                  event.stopPropagation();
                  setLocalError(null);
                  onClear();
                }}
              >
                <X className="h-4 w-4" />
                Choose a different file
              </Button>
            ) : null}
          </>
        ) : (
          <>
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl border shadow-xs transition-colors',
                isDragActive
                  ? 'border-primary/30 bg-primary-soft text-primary'
                  : 'border-border/90 bg-canvas-muted text-muted',
              )}
            >
              <Upload className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="mt-4 font-medium text-foreground">
              {isDragActive ? 'Drop your PDF here' : 'Drag and drop onboarding documents'}
            </p>
            <p className="mt-1 text-sm text-muted">PDF only · up to 10MB · or click to browse</p>
            <Button
              className="mt-4"
              variant="secondary"
              type="button"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                handleBrowse();
              }}
            >
              <Upload className="h-4 w-4" />
              Upload document
            </Button>
          </>
        )}
      </div>

      {localError ? (
        <div className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      ) : null}

      {uploadStatus === 'success' && statusMessage ? (
        <div className="flex items-start gap-2 rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      ) : null}

      {uploadStatus === 'error' && statusMessage ? (
        <div className="flex items-start gap-2 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      ) : null}
    </div>
  );
}
