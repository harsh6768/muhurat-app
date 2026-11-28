/** The Muhurat mark: a clock face in the accent colour. */
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--accent)" />
      <circle cx="32" cy="34" r="16" fill="none" stroke="var(--accent-ink)" strokeWidth="5" />
      <path d="M32 24v10l7 5" fill="none" stroke="var(--accent-ink)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
