// Everything here is a pure function so it can be unit tested.

// e.g. "bunny@okaxis", "98765.43210@ybl"
export function isValidUpiId(value: string): boolean {
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(value.trim());
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

// "4111111111111111" -> "4111 1111 1111 1111"
export function formatCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay' | null;

export function detectCardBrand(value: string): CardBrand {
  const n = digitsOnly(value);
  if (/^4/.test(n)) return 'Visa';
  const firstFour = Number(n.slice(0, 4));
  if (/^5[1-5]/.test(n) || (firstFour >= 2221 && firstFour <= 2720)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(n)) return 'RuPay';
  return null;
}

// Luhn checksum: double every second digit from the right, the sum must end in 0.
export function passesLuhn(value: string): boolean {
  const n = digitsOnly(value);
  if (n.length === 0) return false;
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let digit = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export function isValidCardNumber(value: string): boolean {
  const n = digitsOnly(value);
  return n.length === 16 && detectCardBrand(n) !== null && passesLuhn(n);
}

// "0428" or "04/28" -> "04/28"
export function formatExpiry(value: string): string {
  const n = digitsOnly(value).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

// Valid if MM/YY is a real month and not before the current month.
export function isValidExpiry(value: string, now: Date = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth() + 1;
  return year > thisYear || (year === thisYear && month >= thisMonth);
}

export function isValidCvv(value: string): boolean {
  return /^\d{3}$/.test(value);
}

export function isValidName(value: string): boolean {
  return /^[a-zA-Z][a-zA-Z .'-]{1,49}$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value);
}

export function isValidPincode(value: string): boolean {
  return /^[1-9]\d{5}$/.test(value);
}
