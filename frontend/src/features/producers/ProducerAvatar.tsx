import type { Producer } from '../../api/types'

export function ProducerAvatar({ producer, size = 'md' }: { producer: Pick<Producer, 'name' | 'photoUrl'>; size?: 'md' | 'lg' }) {
  if (producer.photoUrl) return <img className={`avatar avatar-${size}`} src={producer.photoUrl} alt={producer.name} />

  const initials = producer.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return <div className={`avatar avatar-${size}`} aria-hidden>{initials}</div>
}
