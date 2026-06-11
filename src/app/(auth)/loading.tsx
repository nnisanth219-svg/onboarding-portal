import { AuthLayout } from '@/components/auth/auth-layout';
import { AuthFormPanel } from '@/components/auth/auth-form-panel';
import { AppLoader } from '@/components/ui/app-loader';

export default function AuthLoading() {
  return (
    <AuthLayout>
      <AuthFormPanel className="flex min-h-[280px] items-center justify-center">
        <AppLoader variant="section" />
      </AuthFormPanel>
    </AuthLayout>
  );
}
