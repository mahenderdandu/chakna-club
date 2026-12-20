const MAX_QTY = 10;

interface Props {
  qty: number;
  label: string; // product name, used in the button labels for screen readers
  onChange: (qty: number) => void;
}

export default function QtyStepper({ qty, label, onChange }: Props) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Decrease quantity of ${label}`} disabled={qty <= 1} onClick={() => onChange(qty - 1)}>
        −
      </button>
      <output aria-live="polite" aria-label={`Quantity of ${label}`}>{qty}</output>
      <button type="button" aria-label={`Increase quantity of ${label}`} disabled={qty >= MAX_QTY} onClick={() => onChange(qty + 1)}>
        +
      </button>
    </div>
  );
}
