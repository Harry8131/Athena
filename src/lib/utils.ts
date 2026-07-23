import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Returns today's date string (YYYY-MM-DD) in the given IANA timezone.
// Falls back to UTC if timezone is null/undefined/invalid.
export function localDateString(timezone?: string | null): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone ?? "UTC",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}
