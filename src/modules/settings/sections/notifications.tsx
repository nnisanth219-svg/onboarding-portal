'use client';

import { Card, AppLoader } from '@/components/ui';
import type { NotificationPref } from '@/data/types';
import { fetchSettings, updateSettingsApi } from '@/modules/settings/api/client';
import { useEffect, useState } from 'react';

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<NotificationPref[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { settings } = await fetchSettings();
        if (!cancelled) setPrefs(settings.notificationPrefs);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load notifications.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = async (index: number) => {
    const next = prefs.map((p, i) => (i === index ? { ...p, enabled: !p.enabled } : p));
    setPrefs(next);
    try {
      await updateSettingsApi({ notificationPrefs: next });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update.');
      setPrefs(prefs);
    }
  };

  return (
    <Card className="space-y-5 p-6">
      <div>
        <p className="text-lg font-semibold text-foreground">Notifications</p>
        <p className="text-sm text-muted">Control email and in-app alerts for your HR team.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? (
        <AppLoader variant="section" className="py-6" />
      ) : (
        <div className="space-y-3 text-sm text-foreground">
          {prefs.map((item, index) => (
            <label
              key={item.label}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-border/60 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-foreground">{item.label}</p>
                <p className="text-muted">{item.detail}</p>
                <span className="text-xs uppercase tracking-[0.2em] text-muted">{item.channel}</span>
              </div>
              <input
                type="checkbox"
                checked={item.enabled}
                onChange={() => void toggle(index)}
                className="h-4 w-4 rounded border border-border/60 text-primary focus:ring-primary"
              />
            </label>
          ))}
        </div>
      )}
    </Card>
  );
}
