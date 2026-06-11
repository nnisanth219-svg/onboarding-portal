import { AuthLayout } from '@/components/auth/auth-layout';
import { DemoCredentialsCard } from '@/components/demo/demo-credentials-card';

export default function DemoLaunchPage() {
  return (
    <AuthLayout>
      <DemoCredentialsCard showBackLink />
    </AuthLayout>
  );
}
