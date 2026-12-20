import { describe, expect, it } from 'vitest';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidExpiry,
  isValidUpiId,
  passesLuhn,
} from './validators';

describe('UPI', () => {
  it('accepts handle@bank and rejects junk', () => {
    expect(isValidUpiId('bunny@okaxis')).toBe(true);
    expect(isValidUpiId('9876543210@ybl')).toBe(true);
    expect(isValidUpiId('bunny')).toBe(false);
    expect(isValidUpiId('bunny@')).toBe(false);
    expect(isValidUpiId('@okaxis')).toBe(false);
    expect(isValidUpiId('bun ny@okaxis')).toBe(false);
  });
});

describe('cards', () => {
  it('groups digits in fours', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
    expect(formatCardNumber('41111')).toBe('4111 1');
  });

  it('detects the brand', () => {
    expect(detectCardBrand('4111')).toBe('Visa');
    expect(detectCardBrand('5500')).toBe('Mastercard');
    expect(detectCardBrand('2221')).toBe('Mastercard');
    expect(detectCardBrand('6070')).toBe('RuPay');
    expect(detectCardBrand('3700')).toBe(null);
  });

  it('runs the Luhn check', () => {
    expect(passesLuhn('4111111111111111')).toBe(true);
    expect(passesLuhn('4111111111111112')).toBe(false);
    expect(isValidCardNumber('5555 5555 5555 4444')).toBe(true);
  });

  it('rejects past expiry dates', () => {
    const now = new Date('2026-12-20');
    expect(formatExpiry('1227')).toBe('12/27');
    expect(isValidExpiry('12/26', now)).toBe(true);
    expect(isValidExpiry('11/26', now)).toBe(false);
    expect(isValidExpiry('13/27', now)).toBe(false);
  });
});

describe('README test cards', () => {
  it('are all valid', () => {
    for (const n of ['4111 1111 1111 1111', '5555 5555 5555 4444', '6074 8200 0000 0009']) {
      expect(isValidCardNumber(n)).toBe(true);
    }
  });
});
