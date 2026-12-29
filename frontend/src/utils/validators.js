const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

export function validateFullName(fullName) {
  const trimmed = (fullName || '').trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2 || trimmed.length > 100) {
    return 'Name must be between 2 and 100 characters.';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must contain at least 8 characters.';
  return '';
}

/**
 * Evaluates password strength across length, case mix, digits, and special characters.
 */
export function getPasswordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    upperLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (!password) {
    return { score: 0, label: 'Enter a password', variant: 'neutral', checks };
  }
  if (!checks.length) {
    return { score: 1, label: 'Too short (min 8 chars)', variant: 'danger', checks };
  }
  if (passedCount <= 2) {
    return { score: 2, label: 'Fair', variant: 'warning', checks };
  }
  if (passedCount === 3) {
    return { score: 3, label: 'Strong', variant: 'champagne', checks };
  }
  return { score: 4, label: 'Very strong', variant: 'success', checks };
}
