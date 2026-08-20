const gradients: Record<string, string> = {
  burgers: 'from-amber-100 to-orange-200',
  pizza: 'from-red-100 to-amber-200',
  chicken: 'from-lime-100 to-emerald-200',
  drinks: 'from-sky-100 to-blue-200',
  desserts: 'from-fuchsia-100 to-violet-200',
}

interface FoodImageProps {
  emoji: string
  categoryId: string
  /** Real photo URL; when provided it replaces the emoji placeholder. */
  imageUrl?: string
  alt: string
  className?: string
}

/**
 * Food thumbnail. The prototype ships emoji placeholders on a soft gradient so
 * it works offline; pass `imageUrl` once real photography is available.
 */
export function FoodImage({ emoji, categoryId, imageUrl, alt, className = 'h-24' }: FoodImageProps) {
  if (imageUrl) {
    return <img src={imageUrl} alt={alt} className={`w-full rounded-lg object-cover ${className}`} />
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`grid w-full place-items-center rounded-lg bg-gradient-to-br ${gradients[categoryId] ?? 'from-ink-100 to-ink-200'} ${className}`}
    >
      <span className="text-4xl leading-none">{emoji}</span>
    </div>
  )
}
