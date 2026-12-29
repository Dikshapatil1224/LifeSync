/**
 * Linear progress bar with optional label and tabular percentage display.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  label = '',
  showValue = true,
  variant = 'forest',
  size = 'md',
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div className={`ls-progress-wrap ${className}`.trim()}>
      {label || showValue ? (
        <div className="ls-progress-meta">
          <span>{label}</span>
          {showValue ? <strong className="tabular-nums">{percent}%</strong> : null}
        </div>
      ) : null}
      <div
        className={`ls-progress-track ls-progress-track--${size}`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className={`ls-progress-fill ls-progress-fill--${variant}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Dynamic SVG circular progress ring with customizable size, stroke, and center content.
 */
export function RingProgress({
  value = 0,
  size = 132,
  strokeWidth = 11,
  color = 'var(--color-forest)',
  trackColor = 'var(--color-ivory-muted)',
  titleColor = 'var(--color-forest-deep)',
  subtitleColor = 'var(--color-text-secondary)',
  centerTitle = null,
  centerSubtitle = null,
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="ls-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="ls-ring-center">
        <strong
          className="tabular-nums"
          style={{ fontSize: size * 0.2, fontWeight: 800, color: titleColor }}
        >
          {centerTitle ?? `${Math.round(clamped)}%`}
        </strong>
        {centerSubtitle ? (
          <span style={{ fontSize: '0.72rem', color: subtitleColor }}>
            {centerSubtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}
