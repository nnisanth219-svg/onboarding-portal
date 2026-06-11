import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F7FBFF',
};

/** Matches src/assets/images/favicon.svg — served from /favicon.svg and app/icon.svg */
const FAVICON = '/favicon.svg';

export const metadata: Metadata = {
  title: 'OnboardHub — Employee Onboarding',
  description: 'Enterprise employee onboarding portal for HR teams',
  icons: {
    icon: [{ url: FAVICON, type: 'image/svg+xml' }],
    shortcut: FAVICON,
    apple: FAVICON,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-canvas font-sans text-foreground antialiased">{children}</body>
    </html>
  );
}
