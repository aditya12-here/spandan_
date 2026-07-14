import { Info } from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Footer — application-wide footer.
 *
 * Always rendered inside `PageLayout`. Three zones: brand, meta, env.
 *
 * Accessibility:
 *   - `<footer role="contentinfo">` landmark
 *   - Env indicator is announced as plain text
 *
 * Composition: <PageLayout> already wraps content with this. Routes don't
 * need to opt in.
 */
interface FooterProps {
  /** App version, e.g. "v0.1.0". */
  version?: string;
  /** Environment, e.g. "staging", "production". */
  environment?: string;
  /** Build hash, e.g. commit SHA. */
  buildHash?: string;
  /** Copyright line. */
  copyright?: string;
  /** Optional quick links. */
  links?: Array<{ label: string; href: string }>;
  className?: string;
}

export function Footer({
  version = 'v0.1.0',
  environment = 'development',
  buildHash,
  copyright = '© Spandan',
  links = [],
  className,
}: FooterProps) {
  return (
    <footer
      role="contentinfo"
      aria-label="Application footer"
      className={cn(
        'mt-12 pt-6 pb-2 border-t border-border-subtle',
        'text-caption text-text-tertiary',
        className,
      )}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copyright}</span>
          {version ? <span aria-label="Version">• {version}</span> : null}
          {buildHash ? (
            <span aria-label="Build hash" className="font-mono">
              • {buildHash}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {links.length > 0 ? (
            <nav aria-label="Footer links" className="flex items-center gap-3">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="hover:text-text-secondary transition-colors duration-fast"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          ) : null}
          <span
            className={cn(
              'inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium',
              environment === 'production'
                ? 'bg-feedback-success-bg text-feedback-success'
                : environment === 'staging'
                  ? 'bg-feedback-warning-bg text-feedback-warning'
                  : 'bg-subtle text-text-secondary',
            )}
            aria-label={`Environment: ${environment}`}
          >
            {environment}
          </span>
        </div>
      </div>
    </footer>
  );
}