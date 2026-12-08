/** Converts "$29.99" or "Item total: $29.99" to 29.99 */
export function parsePrice(text: string | null): number {
  const match = (text ?? '').match(/\$?(\d+(?:\.\d+)?)\s*$/);
  if (!match) throw new Error(`Could not parse price from: "${text}"`);
  return Number(match[1]);
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function sortedAsc<T>(arr: T[], compare?: (a: T, b: T) => number): T[] {
  return [...arr].sort(compare);
}

export function uniqueSuffix(): string {
  return `${Date.now()}${Math.floor(Math.random() * 1000)}`;
}
