const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric amount in Indian Rupees (e.g. ₹1,250 or -₹450).
 */
export function formatINR(amount: number, wholeOnly = false): string {
  if (!Number.isFinite(amount)) return '₹0';
  const rounded = Math.round(amount * 100) / 100;
  if (wholeOnly || Number.isInteger(rounded)) {
    return inrWholeFormatter.format(Math.round(rounded));
  }
  return inrFormatter.format(rounded);
}

/**
 * Escapes a single cell value safely for CSV export.
 */
export function escapeCSVCell(value: string | number): string {
  const str = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
