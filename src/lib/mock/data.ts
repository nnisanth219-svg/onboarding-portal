import type { TaskStatus } from '@/data/types';

/** Legacy UI placeholders — prefer live API data from Firebase seed records. */

export const MOCK_STATS = {
  totalEmployees: 3,
  pendingOnboarding: 2,
  completedOnboarding: 1,
  documentsPending: 2,
};

export const MOCK_EMPLOYEES = [
  {
    id: '1',
    name: 'Alex Rivera',
    email: 'alex.rivera@company.com',
    role: 'Software Engineer',
    department: 'Engineering',
    startDate: '2026-06-10',
    status: 'in_progress' as const,
    progress: 50,
  },
  {
    id: '2',
    name: 'Jordan Kim',
    email: 'jordan.kim@company.com',
    role: 'Product Designer',
    department: 'Design',
    startDate: '2026-06-18',
    status: 'invited' as const,
    progress: 10,
  },
  {
    id: '3',
    name: 'Taylor Brooks',
    email: 'taylor.brooks@company.com',
    role: 'Account Executive',
    department: 'Sales',
    startDate: '2026-05-20',
    status: 'completed' as const,
    progress: 100,
  },
];

export const MOCK_TASKS: Array<{
  id: string;
  title: string;
  employee: string;
  due: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
}> = [
  { id: '1', title: 'Complete I-9 verification', employee: 'Alex Rivera', due: 'Jun 12', status: 'pending', priority: 'high' },
  { id: '2', title: 'IT equipment setup', employee: 'Alex Rivera', due: 'Jun 08', status: 'in_progress', priority: 'medium' },
  { id: '3', title: 'Sign employee handbook', employee: 'Jordan Kim', due: 'Jun 20', status: 'pending', priority: 'medium' },
];

export const MOCK_ACTIVITY = [
  { id: '1', text: 'Alex Rivera submitted tax forms', time: '2 hours ago' },
  { id: '2', text: 'Jordan Kim invited to onboarding', time: '5 hours ago' },
  { id: '3', text: 'Taylor Brooks completed onboarding', time: 'Yesterday' },
];

export const MOCK_DOCUMENTS = [
  { id: '1', title: 'Employee Handbook', type: 'Handbook', employee: 'Alex Rivera', status: 'required' as const },
  { id: '2', title: 'W-4 Tax Form', type: 'Tax form', employee: 'Alex Rivera', status: 'submitted' as const },
  { id: '3', title: 'Offer Letter', type: 'Contract', employee: 'Jordan Kim', status: 'approved' as const },
];
