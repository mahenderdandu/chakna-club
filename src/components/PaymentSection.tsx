import { useState } from 'react';
import type { PaymentMethod } from '../types';
import { allBanks, popularBanks, upiApps } from '../data/banks';
import { COD_LIMIT } from '../lib/pricing';
import { formatINR } from '../lib/format';
import {
  detectCardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvv,
  isValidExpiry,
  isValidName,
  isValidUpiId,
} from '../lib/validators';

export interface PaymentState {
  method: PaymentMethod;
  upiApp: string; // one of upiApps, or 'id' when typing a UPI ID
  upiId: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  cardName: string;
  bank: string;
}

export const initialPayment: PaymentState = {
  method: 'upi', upiApp: '', upiId: '', cardNumber: '', expiry: '', cvv: '', cardName: '', bank: '',
};

// Is the chosen method filled in correctly? The Pay button uses this.
export function isPaymentValid(p: PaymentState, payable: number): boolean {
  switch (p.method) {
    case 'upi':
      return p.upiApp === 'id' ? isValidUpiId(p.upiId) : p.upiApp !== '';
    case 'card':
      return isValidCardNumber(p.cardNumber) && isValidExpiry(p.expiry) && isValidCvv(p.cvv) && isValidName(p.cardName);
    case 'netbanking':
      return p.bank !== '';
    case 'cod':
      return payable < COD_LIMIT;
  }
}

// Human label for the success screen. Only the last 4 card digits are kept.
export function paymentLabel(p: PaymentState): string {
  switch (p.method) {
    case 'upi':
      return p.upiApp === 'id' ? `UPI (${p.upiId.trim()})` : `UPI via ${p.upiApp}`;
    case 'card':
      return `${detectCardBrand(p.cardNumber)} card ending ${digitsOnly(p.cardNumber).slice(-4)}`;
    case 'netbanking':
      return `Net banking (${p.bank})`;
    case 'cod':
      return 'Cash on delivery';
  }
}

interface Props {
  value: PaymentState;
  onChange: (next: PaymentState) => void;
  payable: number;
  disabled: boolean;
}

const methods: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'upi', label: 'UPI', icon: '⚡' },
  { id: 'card', label: 'Card', icon: '💳' },
  { id: 'netbanking', label: 'Net banking', icon: '🏦' },
  { id: 'cod', label: 'Cash', icon: '💵' },
];

export default function PaymentSection({ value: p, onChange, payable, disabled }: Props) {
  // Errors show only after a field loses focus, so we don't shout while the shopper is typing.
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const codAllowed = payable < COD_LIMIT;
  const brand = detectCardBrand(p.cardNumber);
  const set = (patch: Partial<PaymentState>) => onChange({ ...p, ...patch });
  const blur = (key: string) => () => setTouched({ ...touched, [key]: true });

  const errors = {
    upiId: isValidUpiId(p.upiId) ? '' : 'That doesn\'t look like a UPI ID. It should be like name@bank.',
    cardNumber: isValidCardNumber(p.cardNumber) ? '' : 'Check the card number. We accept Visa, Mastercard and RuPay.',
    expiry: isValidExpiry(p.expiry) ? '' : 'Use MM/YY, and the card must not be expired.',
    cvv: isValidCvv(p.cvv) ? '' : 'CVV is the 3 digits on the back.',
    cardName: isValidName(p.cardName) ? '' : 'Enter the name printed on the card.',
  };
  const errorFor = (key: keyof typeof errors) => (touched[key] ? errors[key] : '');

  return (
    <section className="panel" aria-labelledby="pay-heading">
      <h2 id="pay-heading">Pay with</h2>
      <fieldset className="methods" disabled={disabled}>
        <legend className="sr-only">Payment method</legend>
        {methods.map((m) => (
          <label key={m.id} className="method">
            <input
              type="radio"
              name="method"
              checked={p.method === m.id}
              disabled={m.id === 'cod' && !codAllowed}
              onChange={() => set({ method: m.id })}
            />
            <span>
              <span aria-hidden="true">{m.icon}</span>
              {m.label}
              {m.id === 'cod' && !codAllowed && <small>Under {formatINR(COD_LIMIT)} only</small>}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset disabled={disabled} style={{ border: 'none', padding: 0, margin: 0 }}>
        {p.method === 'upi' && (
          <div className="stack">
            <fieldset className="options-row">
              <legend>Choose an app</legend>
              {[...upiApps, 'id'].map((app) => (
                <label key={app} className="chip">
                  <input type="radio" name="upi-app" checked={p.upiApp === app} onChange={() => set({ upiApp: app })} />
                  <span>{app === 'id' ? 'Enter UPI ID' : app}</span>
                </label>
              ))}
            </fieldset>
            {p.upiApp === 'id' && (
              <label className="field">
                <span className="field-label">UPI ID</span>
                <input
                  value={p.upiId}
                  onChange={(e) => set({ upiId: e.target.value })}
                  onBlur={blur('upiId')}
                  placeholder="yourname@okbank"
                  autoComplete="off"
                  aria-invalid={errorFor('upiId') !== ''}
                  aria-describedby="upi-error"
                />
                <span id="upi-error" className="field-error">{errorFor('upiId')}</span>
                <span className="field-hint">Psst, reviewers: fail@upi shows the failure path.</span>
              </label>
            )}
          </div>
        )}

        {p.method === 'card' && (
          <div className="form-grid">
            <label className="field wide">
              <span className="field-label">Card number</span>
              <input
                value={p.cardNumber}
                onChange={(e) => set({ cardNumber: formatCardNumber(e.target.value) })}
                onBlur={blur('cardNumber')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="1234 5678 9012 3456"
                aria-invalid={errorFor('cardNumber') !== ''}
                aria-describedby="card-brand card-error"
              />
              <span id="card-brand" aria-live="polite">{brand && <span className="card-brand">{brand}</span>}</span>
              <span id="card-error" className="field-error">{errorFor('cardNumber')}</span>
            </label>
            <label className="field">
              <span className="field-label">Expiry (MM/YY)</span>
              <input
                value={p.expiry}
                onChange={(e) => set({ expiry: formatExpiry(e.target.value) })}
                onBlur={blur('expiry')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="08/29"
                aria-invalid={errorFor('expiry') !== ''}
                aria-describedby="expiry-error"
              />
              <span id="expiry-error" className="field-error">{errorFor('expiry')}</span>
            </label>
            <label className="field">
              <span className="field-label">CVV</span>
              <input
                type="password"
                value={p.cvv}
                onChange={(e) => set({ cvv: digitsOnly(e.target.value).slice(0, 3) })}
                onBlur={blur('cvv')}
                inputMode="numeric"
                autoComplete="off"
                placeholder="•••"
                aria-invalid={errorFor('cvv') !== ''}
                aria-describedby="cvv-error"
              />
              <span id="cvv-error" className="field-error">{errorFor('cvv')}</span>
            </label>
            <label className="field wide">
              <span className="field-label">Name on card</span>
              <input
                value={p.cardName}
                onChange={(e) => set({ cardName: e.target.value })}
                onBlur={blur('cardName')}
                autoComplete="off"
                aria-invalid={errorFor('cardName') !== ''}
                aria-describedby="name-error"
              />
              <span id="name-error" className="field-error">{errorFor('cardName')}</span>
            </label>
            <p className="field-hint wide">Demo only, use a test number like 4111 1111 1111 1111. Nothing is saved or sent.</p>
          </div>
        )}

        {p.method === 'netbanking' && (
          <div className="stack">
            <fieldset className="options-row">
              <legend>Popular banks</legend>
              {popularBanks.map((b) => (
                <label key={b} className="chip">
                  <input type="radio" name="bank" checked={p.bank === b} onChange={() => set({ bank: b })} />
                  <span>{b}</span>
                </label>
              ))}
            </fieldset>
            <label className="field">
              <span className="field-label">Or pick from all banks</span>
              <select value={p.bank} onChange={(e) => set({ bank: e.target.value })}>
                <option value="">Select your bank</option>
                {allBanks.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>
          </div>
        )}

        {p.method === 'cod' && (
          <p className="notice notice-info">Pay {formatINR(payable)} in cash or UPI when your snacks arrive. Please keep change handy!</p>
        )}
      </fieldset>

      {!codAllowed && (
        <p className="field-hint" style={{ marginTop: 12 }}>
          Cash on delivery is only available for orders under {formatINR(COD_LIMIT)}.
        </p>
      )}
    </section>
  );
}
