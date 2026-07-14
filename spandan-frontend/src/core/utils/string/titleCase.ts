const SMALL_WORDS = /^(a|an|the|and|but|or|for|nor|on|at|to|by|in|of|is|with)$/i;

export function titleCase(s: string): string {
  return s
    .toLowerCase()
    .split(' ')
    .map((word, i) => {
      if (i > 0 && SMALL_WORDS.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}
