const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function focusFirstFocusable(el: HTMLElement): void {
  const focusable = el.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  focusable?.focus();
}
