export function QuantityInput({ value, max, onChange }: { value: number; max?: number; onChange: (value: number) => void }) {
  const canIncrease = max === undefined || value < max

  return (
    <div className="qty">
      <button type="button" aria-label="Retirer un" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Ajouter un" disabled={!canIncrease} onClick={() => onChange(value + 1)}>+</button>
    </div>
  )
}
