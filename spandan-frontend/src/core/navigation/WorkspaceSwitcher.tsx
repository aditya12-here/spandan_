import { Briefcase } from 'lucide-react';
import { useAuthStore, type SpandanRole } from '@/modules/authentication/store';
import { workspaceNavRegistry } from './registry/workspaceNavRegistry';
import { cn } from '@/core/design-system/foundation/cn';

export function WorkspaceSwitcher({ className }: { className?: string }) {
  const role = useAuthStore((s) => s.user?.role);
  if (!role) return null;
  void workspaceNavRegistry;
  return (
    <div
      className={cn(
        'hidden items-center gap-2 px-2 py-1 rounded-md text-caption text-text-tertiary',
        'border border-dashed border-border-subtle',
        className,
      )}
      aria-label="Workspace switcher (coming soon)"
      title="Workspace switcher -- v2"
    >
      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Single workspace ({role})</span>
    </div>
  );
}

export function listWorkspaces(): Array<{ role: SpandanRole; title: string }> {
  return [
    { role: 'STUDENT', title: workspaceNavRegistry.STUDENT.role },
    { role: 'TEACHER', title: workspaceNavRegistry.TEACHER.role },
    { role: 'ADMIN', title: workspaceNavRegistry.ADMIN.role },
  ];
}
