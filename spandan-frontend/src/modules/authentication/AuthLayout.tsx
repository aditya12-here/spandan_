import type { ReactNode } from 'react';
import { SpandanWordmark } from '@/core/layout/header/SpandanWordmark';

/**
 * AuthLayout — shared shell for auth views.
 *
 * Centered card layout. Brand wordmark above the title. Footer with
 * placeholder legal/help links.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        <SpandanWordmark />
        {children}
        <footer className="text-caption text-text-tertiary flex items-center gap-4">
          <a href="#" className="no-underline hover:text-text-secondary">Terms</a>
          <a href="#" className="no-underline hover:text-text-secondary">Privacy</a>
          <a href="#" className="no-underline hover:text-text-secondary">Help</a>
        </footer>
      </div>
    </main>
  );
}