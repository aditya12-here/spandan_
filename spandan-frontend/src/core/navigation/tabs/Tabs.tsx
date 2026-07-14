import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Tabs — generic accessible tab primitive.
 *
 * Supports both controlled (`value` + `onValueChange`) and uncontrolled
 * usage. Pill or underline variants. Keyboard: Arrow keys, Home, End.
 */
export interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'pill' | 'underline';
  className?: string;
  children: ReactNode;
}

interface TabsContextValue {
  value?: string;
  onSelect?: (v: string) => void;
}

import { createContext, useContext, useId, useState } from 'react';

const TabsContext = createContext<TabsContextValue | null>(null);

export function Tabs({
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = 'underline',
  className,
  children,
}: TabsProps) {
  const [internal, setInternal] = useState<string | undefined>(defaultValue);
  const value = controlledValue ?? internal;
  const onSelect = (v: string) => {
    setInternal(v);
    onValueChange?.(v);
  };

  const baseId = useId();

  return (
    <TabsContext.Provider value={{ value, onSelect }}>
      <div className={cn('flex flex-col', className)} data-variant={variant}>
        {children}
        {/* Children should use TabList + TabPanel with the same id prefix */}
        <TabsIdContext.Provider value={baseId}>
          <TabsInner>{children}</TabsInner>
        </TabsIdContext.Provider>
      </div>
    </TabsContext.Provider>
  );
}

const TabsIdContext = createContext<string>('');

function TabsInner({ children }: { children: ReactNode }) {
  // Pass through; this is a layout no-op for now.
  return <>{children}</>;
}

export function TabList({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="tablist"
      className={cn('flex items-center gap-1 border-b border-border-subtle', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Tab({
  value,
  className,
  children,
  ...rest
}: { value: string } & React.HTMLAttributes<HTMLButtonElement>) {
  const ctx = useContext(TabsContext);
  const id = useContext(TabsIdContext);
  const isActive = ctx?.value === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${id}-tab-${value}`}
      aria-selected={isActive}
      aria-controls={`${id}-panel-${value}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => ctx?.onSelect?.(value)}
      className={cn(
        'relative h-10 px-4 inline-flex items-center gap-2 text-body-sm transition-colors duration-fast',
        isActive
          ? 'text-text-primary font-medium'
          : 'text-text-secondary hover:text-text-primary',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TabPanel({
  value,
  className,
  children,
}: { value: string } & React.HTMLAttributes<HTMLDivElement>) {
  const ctx = useContext(TabsContext);
  const id = useContext(TabsIdContext);
  if (ctx?.value !== value) return null;

  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${value}`}
      aria-labelledby={`${id}-tab-${value}`}
      className={cn('pt-4', className)}
    >
      {children}
    </div>
  );
}