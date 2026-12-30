export type ClassValue = string | number | false | null | undefined;

/** Join truthy class names. Lightweight alternative to clsx (no extra dependency). */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(' ');
}
