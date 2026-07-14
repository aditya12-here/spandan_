/**
 * SpandanWordmark — brand logo + wordmark.
 *
 * SVG inline so we don't depend on an external asset. Color follows
 * `currentColor` so it inherits the surrounding text color (typically
 * text-primary).
 */
export function SpandanWordmark() {
  return (
    <a
      href="/"
      className="inline-flex items-center gap-2 text-text-primary no-underline shrink-0"
      aria-label="Spandan home"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M7 14 Q 14 6, 21 14 T 21 14"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-h5 font-semibold tracking-tight hidden sm:inline">
        Spandan
      </span>
    </a>
  );
}