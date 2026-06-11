'use client';

import { PageHero } from '@/components/app/page-hero';
import { Can } from '@/components/rbac/can';
import { AppLoader, Badge, Button, Card } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import type { AppRoleListItem, UserRoleAssignment } from '@/data/types';
import {
  assignUserRoleApi,
  createRoleApi,
  deleteRoleApi,
  deleteUserRoleAssignmentApi,
  fetchRoles,
  fetchUserRoleAssignments,
  updateRoleApi,
} from '@/modules/user-management/api/client';
import {
  ALL_PERMISSIONS,
  PERMISSION_ALL,
  PERMISSION_GROUPS,
  PERMISSIONS,
  SUPER_ADMIN_ROLE_NAME,
  SUPER_ADMIN_ROLE_SLUG,
} from '@/lib/rbac/permissions';
import { PREDEFINED_ROLES } from '@/lib/rbac/predefined-roles';
import { Pencil, Plus, Shield, Trash2, UserCog } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

type RoleFormState = {
  name: string;
  description: string;
  permissions: string[];
};

const EMPTY_ROLE_FORM: RoleFormState = {
  name: '',
  description: '',
  permissions: [],
};

export function RolesPermissionsPage() {
  const [roles, setRoles] = useState<AppRoleListItem[]>([]);
  const [assignments, setAssignments] = useState<UserRoleAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [roleForm, setRoleForm] = useState<RoleFormState>(EMPTY_ROLE_FORM);
  const [showRoleForm, setShowRoleForm] = useState(false);

  const [assignEmail, setAssignEmail] = useState('');
  const [assignName, setAssignName] = useState('');
  const [assignRoleId, setAssignRoleId] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [{ roles: roleData }, { assignments: assignmentData }] = await Promise.all([
        fetchRoles(),
        fetchUserRoleAssignments(),
      ]);
      setRoles(roleData);
      setAssignments(assignmentData);
      setAssignRoleId((current) => current || roleData[0]?.id || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load roles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const editableRoles = useMemo(() => roles.filter((r) => !r.isSystem), [roles]);
  const assignableRoles = useMemo(
    () => roles.filter((r) => r.slug !== SUPER_ADMIN_ROLE_SLUG),
    [roles],
  );

  const resetRoleForm = () => {
    setEditingRoleId(null);
    setRoleForm(EMPTY_ROLE_FORM);
    setShowRoleForm(false);
  };

  const startCreateRole = () => {
    setEditingRoleId(null);
    setRoleForm(EMPTY_ROLE_FORM);
    setShowRoleForm(true);
  };

  const startEditRole = (role: AppRoleListItem) => {
    setEditingRoleId(role.id);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: role.permissions.includes(PERMISSION_ALL) ? [...ALL_PERMISSIONS] : [...role.permissions],
    });
    setShowRoleForm(true);
  };

  const togglePermission = (permission: string) => {
    setRoleForm((prev) => {
      const has = prev.permissions.includes(permission);
      return {
        ...prev,
        permissions: has
          ? prev.permissions.filter((p) => p !== permission)
          : [...prev.permissions, permission],
      };
    });
  };

  const toggleGroup = (permissions: string[]) => {
    setRoleForm((prev) => {
      const allSelected = permissions.every((p) => prev.permissions.includes(p));
      if (allSelected) {
        return { ...prev, permissions: prev.permissions.filter((p) => !permissions.includes(p)) };
      }
      return { ...prev, permissions: [...new Set([...prev.permissions, ...permissions])] };
    });
  };

  const handleRoleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!roleForm.name.trim() || roleForm.permissions.length === 0) return;

    setSaving(true);
    setError(null);
    try {
      if (editingRoleId) {
        await updateRoleApi(editingRoleId, {
          name: roleForm.name.trim(),
          description: roleForm.description.trim(),
          permissions: roleForm.permissions,
        });
      } else {
        await createRoleApi({
          name: roleForm.name.trim(),
          description: roleForm.description.trim(),
          permissions: roleForm.permissions,
        });
      }
      resetRoleForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (role: AppRoleListItem) => {
    if (role.isSystem) return;
    if (!window.confirm(`Delete role "${role.name}"? Users assigned to it will lose access.`)) return;

    setSaving(true);
    setError(null);
    try {
      await deleteRoleApi(role.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete role.');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignRole = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignEmail.trim() || !assignRoleId) return;

    setSaving(true);
    setError(null);
    try {
      await assignUserRoleApi({
        email: assignEmail.trim(),
        userName: assignName.trim(),
        userId: '',
        roleId: assignRoleId,
      });
      setAssignEmail('');
      setAssignName('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign role.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveAssignment = async (assignment: UserRoleAssignment) => {
    if (!window.confirm(`Remove role assignment for ${assignment.email}?`)) return;
    setSaving(true);
    try {
      await deleteUserRoleAssignmentApi(assignment.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove assignment.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <AppLoader variant="page" />;
  }

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="User Management"
        title="Roles & Permissions"
        subtitle="Define access levels and control which modules, pages, and actions each user can use"
        breadcrumbs={[
          { label: 'User Management', href: '/user-management/roles' },
          { label: 'Roles & Permissions' },
        ]}
        actions={
          <Can permission={PERMISSIONS.ROLES_CREATE}>
            <button type="button" onClick={startCreateRole} className={buttonClasses('primary', 'md')}>
              <Plus className="h-4 w-4" />
              Create role
            </button>
          </Can>
        }
      />

      {error ? (
        <Card padding="md">
          <p className="text-sm text-danger">{error}</p>
        </Card>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card padding="none" className="overflow-hidden">
          <div className="border-b border-border/80 px-6 py-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" strokeWidth={1.75} />
              <h2 className="font-semibold text-foreground">Roles</h2>
            </div>
            <p className="mt-1 text-sm text-muted">
              {SUPER_ADMIN_ROLE_NAME} has full access. Custom roles grant selected permissions only.
            </p>
          </div>
          <div className="divide-y divide-border/70">
            {roles.length === 0 ? (
              <p className="px-6 py-10 text-sm text-muted">No roles defined yet.</p>
            ) : (
              roles.map((role) => (
                <div key={role.id} className="flex flex-wrap items-start justify-between gap-4 px-6 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-foreground">{role.name}</p>
                      {role.isSystem ? <Badge variant="primary">System</Badge> : null}
                      <Badge variant="muted" className="font-mono text-[10px]">
                        {role.code}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">{role.description || 'No description'}</p>
                    <p className="mt-2 text-xs text-muted">
                      {role.permissions.includes(PERMISSION_ALL)
                        ? 'All permissions'
                        : `${role.permissions.length} permission${role.permissions.length === 1 ? '' : 's'}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Can permission={PERMISSIONS.ROLES_EDIT}>
                      <button
                        type="button"
                        disabled={role.isSystem}
                        onClick={() => startEditRole(role)}
                        className={buttonClasses('secondary', 'sm')}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </Can>
                    <Can permission={PERMISSIONS.ROLES_DELETE}>
                      <button
                        type="button"
                        disabled={role.isSystem || saving}
                        onClick={() => void handleDeleteRole(role)}
                        className={buttonClasses('secondary', 'sm')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </Can>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-primary" strokeWidth={1.75} />
            <h2 className="font-semibold text-foreground">User assignments</h2>
          </div>
          <p className="mt-1 text-sm text-muted">Assign a role to a user by email address.</p>

          <Can permission={PERMISSIONS.ROLES_ASSIGN}>
            <form onSubmit={handleAssignRole} className="mt-4 space-y-3">
              <input
                value={assignEmail}
                onChange={(e) => setAssignEmail(e.target.value)}
                placeholder="user@company.com"
                className="enterprise-input"
                required
              />
              <input
                value={assignName}
                onChange={(e) => setAssignName(e.target.value)}
                placeholder="Display name (optional)"
                className="enterprise-input"
              />
              <select
                value={assignRoleId}
                onChange={(e) => setAssignRoleId(e.target.value)}
                className="enterprise-input"
                required
              >
                {assignableRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
              <Button type="submit" disabled={saving || roles.length === 0}>
                Assign role
              </Button>
            </form>
          </Can>

          <ul className="mt-6 space-y-2">
            {assignments.length === 0 ? (
              <li className="text-sm text-muted">No user assignments yet.</li>
            ) : (
              assignments.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{item.userName || item.email}</p>
                    <p className="truncate text-xs text-muted">
                      {item.email} · {item.roleName}
                    </p>
                  </div>
                  <Can permission={PERMISSIONS.ROLES_ASSIGN}>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleRemoveAssignment(item)}
                      className="text-xs font-medium text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </Can>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>

      {showRoleForm ? (
        <Card padding="lg">
          <h3 className="font-semibold text-foreground">
            {editingRoleId ? 'Edit role' : 'Create role'}
          </h3>
          <form onSubmit={handleRoleSubmit} className="mt-4 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="role-name" className="text-sm font-medium text-foreground">
                  Role name
                </label>
                <input
                  id="role-name"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm((p) => ({ ...p, name: e.target.value }))}
                  className="enterprise-input"
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="role-desc" className="text-sm font-medium text-foreground">
                  Description
                </label>
                <input
                  id="role-desc"
                  value={roleForm.description}
                  onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                  className="enterprise-input"
                  placeholder="What can users with this role do?"
                />
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground">Permissions</p>
              <p className="mt-1 text-xs text-muted">
                Select the modules, pages, and actions this role can access.
              </p>
              <div className="mt-4 space-y-4">
                {PERMISSION_GROUPS.map((group) => {
                  const groupKeys = group.permissions.map((p) => p.key);
                  const allSelected = groupKeys.every((k) => roleForm.permissions.includes(k));
                  return (
                    <div key={group.id} className="rounded-xl border border-border/80 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-foreground">{group.label}</p>
                          <p className="text-xs text-muted">{group.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleGroup(groupKeys)}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          {allSelected ? 'Clear all' : 'Select all'}
                        </button>
                      </div>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {group.permissions.map((perm) => (
                          <label
                            key={perm.key}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-hover"
                          >
                            <input
                              type="checkbox"
                              checked={roleForm.permissions.includes(perm.key)}
                              onChange={() => togglePermission(perm.key)}
                              className="h-4 w-4 rounded border-border text-primary"
                            />
                            <span>{perm.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-border/80 pt-4">
              <Button type="submit" disabled={saving || !roleForm.permissions.length}>
                {saving ? 'Saving…' : editingRoleId ? 'Save changes' : 'Create role'}
              </Button>
              <button type="button" onClick={resetRoleForm} className={buttonClasses('secondary', 'md')}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="md">
        <h3 className="font-semibold text-foreground">Standard business roles</h3>
        <p className="mt-1 text-sm text-muted">
          These predefined roles are seeded for the workspace. Only {SUPER_ADMIN_ROLE_NAME} (
          demo@onboardhub.com) holds full access. Assign one of the roles below to new users.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PREDEFINED_ROLES.filter((r) => r.slug !== SUPER_ADMIN_ROLE_SLUG).map((role) => (
            <div key={role.slug} className="rounded-xl border border-border/80 p-3">
              <p className="font-medium text-foreground">{role.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{role.description}</p>
              <p className="mt-2 text-[11px] text-muted">
                {role.permissions.length} permission{role.permissions.length === 1 ? '' : 's'}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
