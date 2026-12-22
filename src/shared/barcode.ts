/** The last digit of an EAN-13 barcode, which lets a scanner notice a misread. */
export function checkDigit(first12: string): string {
  const sum = [...first12].reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return String((10 - (sum % 10)) % 10);
}

export function isEan13(code: string): boolean {
  return /^\d{13}$/.test(code) && checkDigit(code.slice(0, 12)) === code[12];
}

/**
 * A new barcode for an item that has none. It starts with 2, which is kept for
 * codes a shop makes itself, so it never matches a real product.
 */
export function makeBarcode(): string {
  const digits = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000_000;
  const time = Date.now() % 100;
  const first12 = `2${String(digits).padStart(9, "0")}${String(time).padStart(2, "0")}`;
  return first12 + checkDigit(first12);
}
