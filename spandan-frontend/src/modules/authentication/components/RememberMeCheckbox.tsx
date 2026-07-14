import { cn } from '@/core/design-system/foundation/cn';

interface RememberMeCheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  className?: string;
}

export function RememberMeCheckbox({
  checked,
  onChange,
  className,
}: RememberMeCheckboxProps) {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2 cursor-pointer text-body-sm text-text-secondary',
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-border-default text-brand-primary focus:ring-border-focus"
      />
      Remember me
    </label>
  );
}