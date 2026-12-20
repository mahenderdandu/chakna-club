import type { ReactNode } from 'react';

export default function EmptyState({ emoji, title, children }: { emoji: string; title: string; children: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-emoji" aria-hidden="true">{emoji}</div>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
