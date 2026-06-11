/**
 * Smoke test for EOP API routes + CRUD (run with dev server on :3000).
 * Usage: node scripts/api-smoke-test.mjs
 */

const BASE = process.env.API_BASE ?? 'http://localhost:3000';
const DEMO = {
  email: 'demo@onboardhub.com',
  password: 'Demo@1234',
};

let cookie = '';

function parseSetCookie(header) {
  if (!header) return;
  const part = header.split(';')[0];
  if (part) cookie = part;
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  parseSetCookie(setCookie);
  let json = null;
  const text = await res.text();
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function main() {
  console.log(`\nAPI smoke test → ${BASE}\n`);

  // Public endpoints
  {
    const r = await request('GET', '/api/health');
    record('GET /api/health', r.status === 200 && r.json?.ok, `status=${r.status} firebase=${r.json?.firebase}`);
  }
  {
    const r = await request('GET', '/api/auth/status');
    record('GET /api/auth/status', r.status === 200, `ready=${r.json?.ready}`);
  }
  {
    const r = await request('GET', '/api/demo/status');
    record('GET /api/demo/status', r.status === 200, `configured=${r.json?.configured}`);
  }

  // Demo setup + login
  {
    const r = await request('POST', '/api/demo/setup', { force: false });
    record('POST /api/demo/setup', r.status === 200 && r.json?.ok, `seeded=${r.json?.seeded}`);
  }
  {
    const r = await request('POST', '/api/auth/login', { email: DEMO.email, password: DEMO.password });
    const ok = r.status === 200 && r.json?.user?.email;
    record('POST /api/auth/login', ok, ok ? r.json.user.email : JSON.stringify(r.json));
    if (!ok) {
      console.log('\nCannot continue CRUD tests without session.\n');
      summarize();
      process.exit(1);
    }
  }
  {
    const r = await request('GET', '/api/auth/session');
    record('GET /api/auth/session', r.status === 200 && r.json?.user, r.json?.user?.email ?? `status=${r.status}`);
  }

  // Employees CRUD
  let employeeId = null;
  {
    const r = await request('GET', '/api/employees');
    record('GET /api/employees', r.status === 200 && Array.isArray(r.json?.employees), `count=${r.json?.employees?.length ?? 0}`);
  }
  {
    const r = await request('POST', '/api/employees', {
      name: 'API Test Hire',
      email: `api.test.${Date.now()}@onboardhub.com`,
      jobTitle: 'QA Engineer',
      department: 'Engineering',
      startDate: '2026-07-01',
      manager: 'Demo HR Admin',
      status: 'invited',
    });
    employeeId = r.json?.employee?.id ?? null;
    record('POST /api/employees', r.status === 201 && employeeId, employeeId ?? JSON.stringify(r.json));
  }
  if (employeeId) {
    {
      const r = await request('GET', `/api/employees/${employeeId}`);
      record('GET /api/employees/[id]', r.status === 200 && r.json?.employee?.id === employeeId);
    }
    {
      const r = await request('PATCH', `/api/employees/${employeeId}`, { status: 'in_progress', notes: 'Updated via smoke test' });
      record('PATCH /api/employees/[id]', r.status === 200 && r.json?.employee?.status === 'in_progress');
    }
    {
      const r = await request('DELETE', `/api/employees/${employeeId}`);
      record('DELETE /api/employees/[id]', r.status === 200 && r.json?.ok === true);
    }
  }

  // Tasks CRUD
  let taskId = null;
  {
    const r = await request('GET', '/api/tasks');
    record('GET /api/tasks', r.status === 200 && Array.isArray(r.json?.tasks), `count=${r.json?.tasks?.length ?? 0}`);
  }
  {
    const r = await request('POST', '/api/tasks', {
      title: 'API smoke test task',
      description: 'Created by api-smoke-test',
      employeeName: 'Alex Rivera',
      dueDate: '2026-07-15',
      priority: 'medium',
      status: 'pending',
    });
    taskId = r.json?.task?.id ?? null;
    record('POST /api/tasks', r.status === 201 && taskId, taskId ?? JSON.stringify(r.json));
  }
  if (taskId) {
    {
      const r = await request('GET', `/api/tasks/${taskId}`);
      record('GET /api/tasks/[id]', r.status === 200 && r.json?.task?.id === taskId);
    }
    {
      const r = await request('PATCH', `/api/tasks/${taskId}`, { status: 'in_progress' });
      record('PATCH /api/tasks/[id]', r.status === 200 && r.json?.task?.status === 'in_progress');
    }
    {
      const r = await request('DELETE', `/api/tasks/${taskId}`);
      record('DELETE /api/tasks/[id]', r.status === 200 && r.json?.ok === true);
    }
  }

  // Reports CRUD
  let reportId = null;
  {
    const r = await request('GET', '/api/reports');
    record('GET /api/reports', r.status === 200 && Array.isArray(r.json?.reports), `count=${r.json?.reports?.length ?? 0}`);
  }
  {
    const r = await request('POST', '/api/reports', {
      title: 'API Smoke Report',
      periodLabel: 'Jul 2026',
      summary: 'Automated smoke test report',
      status: 'Draft',
      kpis: [{ label: 'Hires', value: '3', change: '+1' }],
    });
    reportId = r.json?.report?.id ?? null;
    record('POST /api/reports', r.status === 201 && reportId, reportId ?? JSON.stringify(r.json));
  }
  if (reportId) {
    {
      const r = await request('GET', `/api/reports/${reportId}`);
      record('GET /api/reports/[id]', r.status === 200 && r.json?.report?.id === reportId);
    }
    {
      const r = await request('PATCH', `/api/reports/${reportId}`, { status: 'Complete' });
      record('PATCH /api/reports/[id]', r.status === 200 && r.json?.report?.status === 'Complete');
    }
    {
      const r = await request('DELETE', `/api/reports/${reportId}`);
      record('DELETE /api/reports/[id]', r.status === 200 && r.json?.ok === true);
    }
  }

  // Settings
  {
    const r = await request('GET', '/api/settings');
    record('GET /api/settings', r.status === 200 && r.json?.settings?.companyName, r.json?.settings?.companyName);
  }
  {
    const r = await request('PATCH', '/api/settings', { tagline: 'Smoke test tagline' });
    record('PATCH /api/settings', r.status === 200 && r.json?.settings?.tagline === 'Smoke test tagline');
  }
  {
    const r = await request('GET', '/api/settings/team');
    record('GET /api/settings/team', r.status === 200 && Array.isArray(r.json?.team), `count=${r.json?.team?.length ?? 0}`);
  }

  let memberId = null;
  {
    const r = await request('POST', '/api/settings/team', {
      name: 'API Test Member',
      role: 'Coordinator',
      status: 'Active',
    });
    memberId = r.json?.member?.id ?? null;
    record('POST /api/settings/team', r.status === 201 && memberId, memberId ?? JSON.stringify(r.json));
  }
  if (memberId) {
    {
      const r = await request('GET', `/api/settings/team/${memberId}`);
      record('GET /api/settings/team/[id]', r.status === 200 && r.json?.member?.id === memberId);
    }
    {
      const r = await request('PATCH', `/api/settings/team/${memberId}`, { role: 'HR Lead' });
      record('PATCH /api/settings/team/[id]', r.status === 200 && r.json?.member?.role === 'HR Lead');
    }
    {
      const r = await request('DELETE', `/api/settings/team/${memberId}`);
      record('DELETE /api/settings/team/[id]', r.status === 200 && r.json?.ok === true);
    }
  }

  // Forgot password (public) — reset demo password back
  {
    const r = await request('POST', '/api/auth/forgot-password', {
      email: DEMO.email,
      password: DEMO.password,
      confirmPassword: DEMO.password,
    });
    record('POST /api/auth/forgot-password', r.status === 200 && r.json?.ok === true);
  }

  summarize();
  const failed = results.filter((r) => !r.ok).length;
  process.exit(failed > 0 ? 1 : 0);
}

function summarize() {
  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n--- Summary: ${passed} passed, ${failed} failed, ${results.length} total ---\n`);
  if (failed) {
    console.log('Failures:');
    for (const r of results.filter((x) => !x.ok)) {
      console.log(`  - ${r.name}: ${r.detail}`);
    }
  }
}

main().catch((e) => {
  console.error('Smoke test crashed:', e);
  process.exit(1);
});
