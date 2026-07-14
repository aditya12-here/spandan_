import { useEffect, useRef } from 'react';

/**
 * SkipLink — accessibility skip-to-main-content link.
 *
 * Becomes visible only on focus. Pressing Enter jumps focus to the
 * `<main>` element (or any element with id="spandan-main-content").
 *
 * Why: keyboard users would otherwise have to tab through 30+ links
 * (header, sidebar) to reach the page content.
 */
export function SkipLink() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('spandan-main-content');
      if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  return (
    <a
      ref={ref}
      href="#spandan-main-content"
      className="
        sr-only focus:not-sr-only
        focus:fixed focus:top-2 focus:left-2 focus:z-tooltip
        focus:inline-flex focus:items-center focus:gap-2
        focus:h-10 focus:px-4 focus:rounded-md
        focus:bg-brand-primary focus:text-text-inverse
        focus:font-semibold focus:text-body-sm
        focus:shadow-lg
      "
    >
      Skip to main content
    </a>
  );
}