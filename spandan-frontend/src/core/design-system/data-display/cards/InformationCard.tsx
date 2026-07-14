import type { ReactNode } from 'react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

/**
 * InformationCard — neutral informational content with title + body.
 *
 * A composition over the `Card` primitive. Use when a piece of content
 * needs a clear title and an explicit body section but no metrics,
 * status, or actions.
 *
 * Accessibility:
 *   - `<article>` semantic via Card wrapper
 *   - Title is a heading for screen reader navigation
 *   - Actions remain in tab order
 */
export interface InformationCardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function InformationCard({
  title,
  description,
  actions,
  children,
  className,
}: InformationCardProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        {actions ? (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        ) : null}
      </CardHeader>
      <CardBody>{children}</CardBody>
    </Card>
  );
}