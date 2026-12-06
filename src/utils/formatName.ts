export function formatName(firstName: string, lastName: string): string {
  return [firstName, lastName]
    .map((name) => name.trim())
    .filter(Boolean)
    .join(" ");
}
