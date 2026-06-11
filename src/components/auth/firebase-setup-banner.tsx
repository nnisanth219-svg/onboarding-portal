"use client";

import { useEffect, useState } from 'react';

type SetupStatus = {
  ready: boolean;
  projectId?: string;
  message?: string;
};

export function FirebaseSetupBanner() {
  const [status, setStatus] = useState<SetupStatus | null>(null);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: SetupStatus) => {
        if (!data.ready && data.message) setStatus(data);
      })
      .catch(() => {});
  }, []);

  if (!status?.message) return null;

  return (
    <div
      role="alert"
      className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-sm text-amber-950"
    >
      <p className="font-semibold">Firebase setup required</p>
      <p className="mt-1">{status.message}</p>
      <a
        href={
          status.projectId
            ? `https://console.firebase.google.com/project/${status.projectId}/authentication/providers`
            : 'https://console.firebase.google.com/'
        }
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-block font-semibold text-amber-900 underline"
      >
        Open Authentication settings →
      </a>
    </div>
  );
}
