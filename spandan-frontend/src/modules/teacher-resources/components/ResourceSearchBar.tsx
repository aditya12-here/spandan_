import { Search } from 'lucide-react';
import { Input } from '@/core/design-system/components/Input';

interface ResourceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function ResourceSearchBar({ value, onChange }: ResourceSearchBarProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" aria-hidden="true" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search resources by title..."
        aria-label="Search resources"
        className="pl-10"
      />
    </div>
  );
}
