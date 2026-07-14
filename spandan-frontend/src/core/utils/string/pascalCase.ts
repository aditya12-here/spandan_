export function pascalCase(s: string): string {
  const camel = s
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_match, char: string) => char.toUpperCase());
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}
