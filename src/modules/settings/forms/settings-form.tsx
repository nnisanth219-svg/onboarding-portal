'use client';

import { Button, Card, AppLoader } from '@/components/ui';
import { FormEvent, useEffect, useState } from 'react';
import { fetchSettings, updateSettingsApi } from '@/modules/settings/api/client';

export function SettingsForm() {
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [coordinatorEmail, setCoordinatorEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { settings } = await fetchSettings();
        if (cancelled) return;
        setCompanyName(settings.companyName);
        setTagline(settings.tagline);
        setHomeCity(settings.homeCity);
        setCoordinatorEmail(settings.coordinatorEmail);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load settings.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateSettingsApi({
        companyName: companyName.trim(),
        tagline: tagline.trim(),
        homeCity: homeCity.trim(),
        coordinatorEmail: coordinatorEmail.trim(),
      });
      setMessage('Brand signature saved.');
      setTimeout(() => setMessage(null), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <AppLoader variant="section" className="py-8" />
      </Card>
    );
  }

  return (
    <Card padding="md" className="space-y-4">
      <div>
        <p className="page-section-title text-lg">Company profile</p>
        <p className="page-section-desc">Workspace branding and primary contact</p>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="company-name">
              Company name
            </label>
            <input
              id="company-name"
              required
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              className="enterprise-input"
              placeholder="OnboardHub"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="tagline">
              Tagline
            </label>
            <input
              id="tagline"
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              className="enterprise-input"
              placeholder="Streamline every new hire journey"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="home-city">
              Office location
            </label>
            <input
              id="home-city"
              value={homeCity}
              onChange={(event) => setHomeCity(event.target.value)}
              className="enterprise-input"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground" htmlFor="coordinator-email">
              HR contact email
            </label>
            <input
              id="coordinator-email"
              type="email"
              value={coordinatorEmail}
              onChange={(event) => setCoordinatorEmail(event.target.value)}
              className="enterprise-input"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
          {message && <p className="text-sm text-success">{message}</p>}
        </div>
      </form>
    </Card>
  );
}
