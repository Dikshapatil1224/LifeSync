import { useId } from 'react';

/**
 * Accessible text/password/date input with label, icons, hint, and validation error.
 */
export function Input({
  label,
  hint,
  error,
  required = false,
  leftIcon = null,
  rightElement = null,
  id: providedId,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = providedId || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const inputClasses = [
    'ls-input',
    leftIcon ? 'ls-input--with-left-icon' : '',
    rightElement ? 'ls-input--with-right-el' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`ls-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="ls-field-label">
          <span>
            {label}
            {required ? <span className="ls-field-required">*</span> : null}
          </span>
        </label>
      ) : null}

      <div className={`ls-input-wrap ${error ? 'ls-input-wrap--error' : ''}`.trim()}>
        {leftIcon ? <span className="ls-input-icon">{leftIcon}</span> : null}
        <input
          id={inputId}
          className={inputClasses}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...props}
        />
        {rightElement ? <span className="ls-input-right">{rightElement}</span> : null}
      </div>

      {error ? (
        <span id={errorId} className="ls-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={hintId} className="ls-field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/**
 * Accessible multi-line textarea control sharing the design system field wrapper.
 */
export function Textarea({
  label,
  hint,
  error,
  required = false,
  id: providedId,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = providedId || generatedId;

  return (
    <div className={`ls-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="ls-field-label">
          <span>
            {label}
            {required ? <span className="ls-field-required">*</span> : null}
          </span>
        </label>
      ) : null}

      <div className={`ls-input-wrap ${error ? 'ls-input-wrap--error' : ''}`.trim()}>
        <textarea
          id={inputId}
          className="ls-textarea"
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>

      {error ? (
        <span className="ls-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="ls-field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

/**
 * Accessible select control sharing the design system field wrapper.
 */
export function Select({
  label,
  hint,
  error,
  required = false,
  options = [],
  id: providedId,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const inputId = providedId || generatedId;

  return (
    <div className={`ls-field ${className}`.trim()}>
      {label ? (
        <label htmlFor={inputId} className="ls-field-label">
          <span>
            {label}
            {required ? <span className="ls-field-required">*</span> : null}
          </span>
        </label>
      ) : null}

      <div className={`ls-input-wrap ${error ? 'ls-input-wrap--error' : ''}`.trim()}>
        <select
          id={inputId}
          className="ls-select"
          aria-invalid={Boolean(error)}
          {...props}
        >
          {children ||
            options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
        </select>
      </div>

      {error ? (
        <span className="ls-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="ls-field-hint">{hint}</span>
      ) : null}
    </div>
  );
}
