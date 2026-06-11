import { redirect } from 'next/navigation';

export default function DemoPage() {
  redirect('/login?demoCredentials=1');
}
