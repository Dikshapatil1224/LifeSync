import { Check, Circle } from 'lucide-react';
import { Badge } from '../common';
import { getPasswordStrength } from '../../utils/validators';

/**
 * Displays a 4-segment password strength indicator and requirement checklist.
 */
export function PasswordStrengthMeter({ password }) {
  const { score, label, variant, checks } = getPasswordStrength(password);

  const segmentColor = (index) => {
    if (score === 0 || index >= score) return 'var(--color-ivory-muted)';
    if (variant === 'danger') return 'var(--color-danger)';
    if (variant === 'warning') return 'var(--color-warning)';
    if (variant === 'champagne') return 'var(--color-champagne-dark)';
    return 'var(--color-success)';
  };

  const criteria = [
    { key: 'length', text: 'At least 8 characters', met: checks.length },
    { key: 'upperLower', text: 'Uppercase & lowercase letters', met: checks.upperLower },
    { key: 'number', text: 'At least one number', met: checks.number },
    { key: 'special', text: 'Special character (!@#...)', met: checks.special },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
          Password strength
        </span>
        <Badge variant={variant} size="sm">
          {label}
        </Badge>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            style={{
              height: 5,
              borderRadius: 'var(--radius-pill)',
              background: segmentColor(idx),
              transition: 'background-color 200ms ease',
            }}
          />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '4px 10px' }}>
        {criteria.map((item) => (
          <div
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.72rem',
              color: item.met ? 'var(--color-success)' : 'var(--color-text-secondary)',
            }}
          >
            {item.met ? <Check size={12} /> : <Circle size={10} />}
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
