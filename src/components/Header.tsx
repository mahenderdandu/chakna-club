import { Link } from 'react-router-dom';
import { useTotals } from '../store/bagStore';

export default function Header() {
  const { totals } = useTotals();
  const count = totals.itemCount;

  return (
    <header className="site-header">
      <Link to="/" className="logo" aria-label="Chakna Club home">
        <span className="logo-mark" aria-hidden="true">☕</span>
        Chakna<span className="logo-accent">Club</span>
      </Link>
      <Link to="/bag" className="bag-link" aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
        <span aria-hidden="true">🛍️</span>
        {/* key={count} replays the bump animation whenever the count changes */}
        <span key={count} className="bag-count" aria-hidden="true">
          {count}
        </span>
      </Link>
      <span className="sr-only" aria-live="polite">
        {count} {count === 1 ? 'item' : 'items'} in bag
      </span>
    </header>
  );
}
