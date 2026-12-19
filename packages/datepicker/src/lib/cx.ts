export type ClassValue = string | false | null | undefined;

/** Joins truthy class names. Deliberately tiny: no merge semantics. */
export function cx(...values: ClassValue[]): string {
  let result = '';
  for (const value of values) {
    if (value) result = result ? `${result} ${value}` : value;
  }
  return result;
}
