import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Standard shadcn/ui helper: merges Tailwind class lists while resolving
// conflicting utility classes (e.g. "p-2 p-4" -> "p-4").
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Formats a rupee salary figure in the mono/data type role, e.g. 45000 -> "₹45,000".
export function formatINR(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

// Whole days remaining until a deadline, rounded up so "closes in a few
// hours" still reads as "1d left" rather than "0d left".
export function daysUntil(dateStr) {
  const diffMs = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}
