'use client';

import { Card, AppLoader } from '@/components/ui';
import type { SecurityPolicy } from '@/data/types';
import { fetchSettings, updateSettingsApi } from '@/modules/settings/api/client';
import { useEffect, useState } from 'react';

export function SecuritySettings() {
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { settings } = await fetchSettings();
        if (!cancelled) setPolicies(settings.securityPolicies);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load security settings.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = async (index: number) => {
    const next = policies.map((p, i) => (i === index ? { ...p, enabled: !p.enabled } : p));
    setPolicies(next);
    try {
      await updateSettingsApi({ securityPolicies: next });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update.');
      setPolicies(policies);
    }
  };

  return (
    <Card className="space-y-4 p-6">
      <div>
        <p className="text-lg font-semibold text-foreground">Security</p>
        <p className="text-sm text-muted">Keep access safe for guides and city partners.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? (
        <AppLoader variant="section" className="py-6" />
      ) : (
        <div className="space-y-3 text-sm text-foreground">
          {policies.map((policy, index) => (
            <label
              key={policy.title}
              className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-border/60 p-4"
            >
              <div>
                <p className="font-semibold text-foreground">{policy.title}</p>
                <p className="text-muted">{policy.detail}</p>
              </div>
              <input
                type="checkbox"
                checked={policy.enabled}
                onChange={() => void toggle(index)}
                className="mt-1 h-4 w-4 rounded border border-border/60 text-primary focus:ring-primary"
              />
            </label>
          ))}
        </div>
      )}
    </Card>
  );
}
