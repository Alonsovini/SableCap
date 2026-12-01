const KNOWN: [string, number][] = [
  ["9:16", 9 / 16], ["16:9", 16 / 9], ["4:5", 4 / 5], ["5:4", 5 / 4], ["1:1", 1],
  ["3:2", 3 / 2], ["2:3", 2 / 3], ["4:3", 4 / 3], ["3:4", 3 / 4], ["21:9", 21 / 9], ["5:2", 5 / 2],
];

/** "9:16", "16:9", "4:5"... Encaixa no formato conhecido mais próximo (2% de tolerância). */
export function aspectOf(width: number, height: number): string {
  const r = width / height;
  for (const [label, v] of KNOWN) if (Math.abs(r - v) / v < 0.02) return label;
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(width, height);
  return `${width / g}:${height / g}`;
}

/** "9:16" -> "9 / 16" para a propriedade CSS aspect-ratio. */
export function cssAspect(aspect: string | null | undefined, fallback = "16 / 9"): string {
  if (!aspect) return fallback;
  const [w, h] = aspect.split(":");
  return `${w} / ${h}`;
}

export function isPortrait(aspect: string | null | undefined): boolean {
  if (!aspect) return false;
  const [w, h] = aspect.split(":").map(Number);
  return h > w;
}
