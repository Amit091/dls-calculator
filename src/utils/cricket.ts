/**
 * Normalize a cricket over value so the decimal part stays in 0–5 range.
 * Cricket overs use balls 0-5; .6+ is invalid and rolls to the next complete over.
 * e.g. 23.6 → 24.0, 10.5 → 10.5, 9.7 → 10.0
 */
export function normalizeCricketOvers(v: number | null): number | null {
  if (v === null || v === undefined) return null;
  const whole = Math.floor(v);
  const balls = Math.round((v - whole) * 10);
  if (balls >= 6) return whole + 1;
  return whole + balls / 10;
}
