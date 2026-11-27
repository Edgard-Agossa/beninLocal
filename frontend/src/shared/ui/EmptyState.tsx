import type { ReactNode } from 'react'

export function EmptyState({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-emoji" aria-hidden>{emoji}</div>
      <h2>{title}</h2>
      {children}
    </div>
  )
}
