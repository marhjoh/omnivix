/** Type guard for values read from untyped state, e.g. `isOneOf(BANNER_FORMAT_IDS, raw)`. */
export function isOneOf<T extends string>(values: readonly T[], raw: unknown): raw is T {
  return (values as readonly unknown[]).includes(raw);
}

export function oneOfOr<T extends string>(values: readonly T[], raw: unknown, fallback: T): T {
  return isOneOf(values, raw) ? raw : fallback;
}
