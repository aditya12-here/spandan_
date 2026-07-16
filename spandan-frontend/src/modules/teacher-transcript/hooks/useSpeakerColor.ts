const PALETTE = [
  'text-brand',
  'text-feedback-info',
  'text-feedback-success',
  'text-feedback-warning',
] as const;

function hashLabel(label: string): number {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = ((hash << 5) - hash) + label.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function useSpeakerColor() {
  return (label: string): string => {
    if (label.toLowerCase() === 'teacher') return 'text-brand';
    const index = hashLabel(label) % PALETTE.length;
    return PALETTE[index];
  };
}
