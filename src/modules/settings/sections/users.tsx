'use client';

import { Card, Button, AppLoader } from '@/components/ui';
import type { TeamMember, TeamMemberStatus } from '@/data/types';
import {
  createTeamMemberApi,
  deleteTeamMemberApi,
  fetchSettings,
} from '@/modules/settings/api/client';
import { useId, useEffect, useState } from 'react';

export function UserSettings() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Coordinator');
  const [status, setStatus] = useState<TeamMemberStatus>('Active');
  const [saving, setSaving] = useState(false);
  const nameInputId = useId();
  const roleSelectId = useId();
  const statusSelectId = useId();

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { team: members } = await fetchSettings();
      setTeam(members);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load team.');
      setTeam([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const { member } = await createTeamMemberApi({
        name: name.trim(),
        role,
        status,
      });
      setTeam((prev) => [...prev, member]);
      setName('');
      setRole('Coordinator');
      setStatus('Active');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add teammate.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    setError(null);
    try {
      await deleteTeamMemberApi(id);
      setTeam((prev) => prev.filter((member) => member.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove teammate.');
    }
  };

  return (
    <Card className="space-y-6 p-6">
      <div>
        <p className="text-lg font-semibold text-foreground">Team members</p>
        <p className="text-sm text-muted">Manage access for coordinators and partners.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <label htmlFor={nameInputId} className="text-sm font-semibold text-foreground">
            Full name
          </label>
          <input
            id={nameInputId}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-2xl border border-border/60 px-3 py-2 text-sm focus:border-primary focus:outline-none"
            placeholder="Add teammate"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor={roleSelectId} className="text-sm font-semibold text-foreground">
            Role
          </label>
          <select
            id={roleSelectId}
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="w-full rounded-2xl border border-border/60 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="Coordinator">Coordinator</option>
            <option value="Driver Lead">Driver Lead</option>
            <option value="City Partner">City Partner</option>
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor={statusSelectId} className="text-sm font-semibold text-foreground">
            Status
          </label>
          <select
            id={statusSelectId}
            value={status}
            onChange={(event) => setStatus(event.target.value as TeamMemberStatus)}
            className="w-full rounded-2xl border border-border/60 px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="Active">Active</option>
            <option value="Pending invite">Pending invite</option>
          </select>
        </div>
      </div>
      <Button type="button" onClick={() => void handleAdd()} className="rounded-2xl" disabled={saving}>
        {saving ? 'Adding…' : 'Add teammate'}
      </Button>

      {loading ? (
        <AppLoader variant="section" className="py-6" />
      ) : (
        <div className="space-y-3 text-sm text-foreground">
          {team.map((person) => (
            <div
              key={person.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 px-4 py-3"
            >
              <div>
                <p className="font-semibold text-foreground">{person.name}</p>
                <p className="text-muted">{person.role}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs uppercase tracking-[0.2em] text-muted">{person.status}</span>
                <Button variant="ghost" type="button" onClick={() => void handleRemove(person.id)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
