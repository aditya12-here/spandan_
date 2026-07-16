import { Tag } from 'lucide-react';
import { Button } from '@/core/design-system/components/Button';
import { cn } from '@/core/design-system/foundation/cn';

interface CategoryFilterProps {
  categories: { id: string; name: string; color?: string }[];
  selectedCategoryId?: string;
  onSelect: (categoryId: string | undefined) => void;
}

export function CategoryFilter({
  categories,
  selectedCategoryId,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <Tag className="h-4 w-4 text-text-secondary" aria-hidden="true" />
      <Button
        variant="ghost"
        size="sm"
        aria-pressed={selectedCategoryId === undefined}
        className={cn(
          selectedCategoryId === undefined && 'bg-brand-primary text-text-inverse hover:bg-brand-primary-hover',
        )}
        onClick={() => onSelect(undefined)}
      >
        All
      </Button>
      {categories.map((category) => (
        <Button
          key={category.id}
          variant="ghost"
          size="sm"
          aria-pressed={selectedCategoryId === category.id}
          className={cn(
            selectedCategoryId === category.id && 'bg-brand-primary text-text-inverse hover:bg-brand-primary-hover',
          )}
          onClick={() => onSelect(category.id)}
        >
          {category.name}
        </Button>
      ))}
    </div>
  );
}
