import { useEffect, useState } from 'react';
import type { Product } from '../types';
import { categories, products } from '../data/products';
import { discountPercent } from '../lib/format';
import { useBag } from '../store/bagStore';
import ProductCard from '../components/ProductCard';
import VariantSheet from '../components/VariantSheet';
import EmptyState from '../components/EmptyState';

type Sort = 'relevance' | 'price-asc' | 'price-desc' | 'discount';

function sortProducts(list: Product[], sort: Sort): Product[] {
  const copy = [...list];
  if (sort === 'price-asc') copy.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') copy.sort((a, b) => b.price - a.price);
  if (sort === 'discount') copy.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp));
  return copy;
}

export default function ListingPage() {
  const add = useBag((s) => s.add);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('All');
  const [sort, setSort] = useState<Sort>('relevance');
  const [query, setQuery] = useState('');
  const [picking, setPicking] = useState<Product | null>(null);
  const [toast, setToast] = useState('');

  // Pretend we are fetching from an API so the loading state is real.
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const q = query.trim().toLowerCase();
  const visible = sortProducts(
    products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (q === '' || `${p.brand} ${p.name}`.toLowerCase().includes(q)),
    ),
    sort,
  );

  function handleConfirm(product: Product, variant: string) {
    add(product.id, variant);
    setPicking(null);
    setToast(`${product.name} (${variant}) added to bag`);
  }

  return (
    <main className="page" id="main">
      <section className="hero">
        <p className="eyebrow">Est. at the tapri · Delivered in 3 days</p>
        <h1>
          Snacks that <em>deserve</em> your chai.
        </h1>
      </section>

      <div className="toolbar" role="search">
        <label className="field search">
          <span className="sr-only">Search snacks</span>
          <input type="search" placeholder="Search bhujia, laddoo, chai…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="relevance">Our picks</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="discount">Biggest discount</option>
          </select>
        </label>
      </div>

      <div className="chips" role="group" aria-label="Filter by category">
        {categories.map((c) => (
          <button key={c} className="chip-btn" aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="card skeleton" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState emoji="🕵️" title="Nothing on this shelf">
          <p>We looked behind the biscuit tins too. Try another word or category.</p>
          <button className="btn btn-primary" onClick={() => { setQuery(''); setCategory('All'); }}>
            Show everything
          </button>
        </EmptyState>
      ) : (
        <>
          <p className="result-count">{visible.length} snacks</p>
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={setPicking} />
            ))}
          </div>
        </>
      )}

      <VariantSheet product={picking} onClose={() => setPicking(null)} onConfirm={handleConfirm} />
      <p className="toast" role="status" key={toast}>{toast}</p>
    </main>
  );
}
