const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** Format integer paise as rupees, e.g. 34900 -> "₹349". */
export function rupees(paise: number): string {
  return inr.format(paise / 100);
}

/** Parse a rupee string from a form ("349.50") into integer paise. Returns null when invalid. */
export function toPaise(input: FormDataEntryValue | null | undefined): number | null {
  if (input == null) return null;
  const s = String(input).trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}
