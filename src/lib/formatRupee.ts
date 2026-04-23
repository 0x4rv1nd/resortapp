/**
 * Format number as Indian Rupees (e.g. 35000 → "₹35,000").
 */
export function formatRupee(value: number | undefined | null): string {
  const num = Number(value) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}
