/**
 * Shimmer skeleton placeholder for loading states.
 */
export function Skeleton({ width = '100%', height = 16, radius = 'var(--radius-sm)', className = '' }) {
  return (
    <div
      className={`ls-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

/**
 * Multi-row skeleton list helper for cards and tables.
 */
export function SkeletonList({ rows = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} height={46} radius="var(--radius-md)" />
      ))}
    </div>
  );
}
