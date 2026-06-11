'use client';

import { Badge, Button, Card } from '@/components/ui';
import { MOCK_DOCUMENTS } from '@/lib/mock/data';
import { FileUp, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

const statusVariant = {
  required: 'warning' as const,
  submitted: 'primary' as const,
  approved: 'success' as const,
};

export function DocumentsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const names = Array.from(files)
      .map((f) => f.name)
      .join(', ');
    setUploadMessage(`Selected: ${names} — upload will connect when document APIs are enabled.`);
    setTimeout(() => setUploadMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.doc,.docx"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
      />

      <Card
        padding="lg"
        className="flex flex-col items-center justify-center border-2 border-dashed border-border bg-hover/30 text-center transition-colors duration-200 hover:border-primary/30 hover:bg-primary-soft/30"
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border/90 bg-canvas-muted shadow-xs">
          <Upload className="h-5 w-5 text-muted" strokeWidth={1.75} />
        </div>
        <p className="mt-4 font-medium text-foreground">Drag and drop files here</p>
        <p className="mt-1 text-sm text-muted">PDF, DOCX up to 10MB · or browse from your device</p>
        {uploadMessage ? <p className="mt-3 text-sm font-medium text-primary">{uploadMessage}</p> : null}
        <Button className="mt-4" variant="secondary" type="button" onClick={() => fileInputRef.current?.click()}>
          <FileUp className="h-4 w-4" />
          Upload document
        </Button>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_DOCUMENTS.map((doc) => (
          <Card key={doc.id} padding="md" className="transition-shadow duration-200 hover:shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-hover">
              <FileUp className="h-4 w-4 text-muted" strokeWidth={1.75} />
            </div>
            <h3 className="mt-4 font-semibold text-foreground">{doc.title}</h3>
            <p className="text-sm text-muted">
              {doc.type} · {doc.employee}
            </p>
            <Badge className="mt-3" variant={statusVariant[doc.status]}>
              {doc.status}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
