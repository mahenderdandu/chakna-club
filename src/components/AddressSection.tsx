import { useState } from 'react';
import { useCheckout } from '../store/checkoutStore';
import { isValidName, isValidPhone, isValidPincode } from '../lib/validators';

const emptyForm = { name: '', phone: '', line: '', city: '', pincode: '' };

export default function AddressSection() {
  const { addresses, selectedAddressId, selectAddress, addAddress } = useCheckout();
  const [mode, setMode] = useState<'view' | 'change' | 'add'>('view');
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);

  const selected = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const errors = {
    name: isValidName(form.name) ? '' : 'Please enter a name.',
    phone: isValidPhone(form.phone) ? '' : 'Enter a 10-digit mobile number.',
    line: form.line.trim().length >= 5 ? '' : 'Add house number and street.',
    city: form.city.trim().length >= 2 ? '' : 'Which city?',
    pincode: isValidPincode(form.pincode) ? '' : 'Pincode is 6 digits.',
  };
  const formValid = Object.values(errors).every((e) => e === '');

  function save(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (!formValid) return;
    addAddress(form);
    setForm(emptyForm);
    setSubmitted(false);
    setMode('view');
  }

  // Shows an error only after the shopper has tried to save.
  function field(key: keyof typeof emptyForm, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) {
    const error = submitted ? errors[key] : '';
    return (
      <label className={`field ${key === 'line' ? 'wide' : ''}`}>
        <span className="field-label">{label}</span>
        <input
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          aria-invalid={error !== ''}
          aria-describedby={`addr-${key}-error`}
          {...props}
        />
        <span id={`addr-${key}-error`} className="field-error">{error}</span>
      </label>
    );
  }

  return (
    <section className="panel" aria-labelledby="address-heading">
      <div className="coupon-row">
        <h2 id="address-heading" style={{ marginBottom: 0 }}>Deliver to</h2>
        {mode === 'view' ? (
          <button className="link-btn" onClick={() => setMode('change')}>Change</button>
        ) : (
          <button className="link-btn" onClick={() => setMode('view')}>Done</button>
        )}
      </div>

      {mode === 'view' && (
        <div className="address-card" style={{ marginTop: 8 }}>
          <strong>{selected.name} · {selected.phone}</strong>
          <span>{selected.line}</span>
          <span>{selected.city} {selected.pincode}</span>
        </div>
      )}

      {mode === 'change' && (
        <fieldset className="stack" style={{ border: 'none', padding: 0, margin: '12px 0 0', gap: 10 }}>
          <legend className="sr-only">Choose a delivery address</legend>
          {addresses.map((a) => (
            <label key={a.id} className="address-option">
              <input type="radio" name="address" checked={a.id === selectedAddressId} onChange={() => selectAddress(a.id)} />
              <span className="address-card">
                <strong>{a.name} · {a.phone}</strong>
                <span>{a.line}, {a.city} {a.pincode}</span>
              </span>
            </label>
          ))}
          <button className="btn btn-ghost" onClick={() => setMode('add')}>+ Add a new address</button>
        </fieldset>
      )}

      {mode === 'add' && (
        <form className="form-grid" style={{ marginTop: 12 }} onSubmit={save} noValidate>
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', 'Mobile', { inputMode: 'numeric', maxLength: 10, autoComplete: 'tel-national' })}
          {field('line', 'House, street, area', { autoComplete: 'street-address' })}
          {field('city', 'City', { autoComplete: 'address-level2' })}
          {field('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}
          <div className="wide" style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setMode('change')}>Cancel</button>
            <button className="btn btn-primary" style={{ flex: 1 }}>Save and deliver here</button>
          </div>
        </form>
      )}
    </section>
  );
}
