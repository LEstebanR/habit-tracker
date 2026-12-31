const TURN = { down: '', left: 'rotate-90', right: '-rotate-90' }

/** Punta trazada a pluma, como las equis. */
export function Chevron({
  to = 'down',
  className = '',
}: {
  to?: keyof typeof TURN
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-5 fill-none stroke-current ${TURN[to]} ${className}`}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.2 8.6c2.3 2.1 4.5 4.3 6.7 7 2.1-2.6 4.3-4.9 6.9-7.2" />
    </svg>
  )
}
