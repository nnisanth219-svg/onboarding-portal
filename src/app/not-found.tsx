import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-6 text-center">
      <h1 className="text-2xl font-semibold text-foreground">404</h1>
      <p className="text-sm text-muted">Page not found.</p>
      <Link href="/" className="text-sm font-medium text-primary hover:underline">
        Back home
      </Link>
    </main>
  );
}
