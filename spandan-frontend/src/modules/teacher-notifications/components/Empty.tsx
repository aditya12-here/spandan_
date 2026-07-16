import { BellOff } from 'lucide-react';

interface EmptyProps {
  searchTerm?: string;
}

export function EmptyState({ searchTerm }: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-text-tertiary">
      <BellOff size={40} className="text-text-tertiary" aria-hidden="true" />
      <p className="text-body mt-4 m-0">
        {searchTerm ? 'No notifications match your search.' : 'No notifications yet.'}
      </p>
    </div>
  );
}
