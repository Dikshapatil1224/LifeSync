import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { PasswordStrengthMeter } from '../../components/auth/PasswordStrengthMeter';
import { Button, Input } from '../../components/common';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import {
  validateEmail,
  validateFullName,
  validatePassword,
} from '../../utils/validators';

/**
 * Registration page: calls POST /api/auth/register, then automatically authenticates via
 * POST /api/auth/login before redirecting to /dashboard.
 */
export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const errors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword:
        !confirmPassword
          ? 'Please confirm your password.'
          : confirmPassword !== password
            ? 'Passwords do not match.'
            : '',
    };
    setFieldErrors(errors);
    return !Object.values(errors).some(Boolean);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const profile = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      showToast({
        title: 'Account created!',
        message: `Welcome to LifeSync, ${profile.fullName}.`,
        variant: 'success',
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setFormError(extractApiError(error, 'Unable to create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Create your account</h2>
        <p style={{ marginTop: 4, fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Start organizing your documents, tasks, and life workflows.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '11px 13px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-danger-soft)',
            color: '#a33e36',
            fontSize: '0.84375rem',
            fontWeight: 500,
          }}
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{formError}</span>
        </div>
      ) : null}

      <Input
        label="Full Name"
        type="text"
        name="fullName"
        autoComplete="name"
        placeholder="e.g., Aarav Sharma"
        value={fullName}
        onChange={(e) => {
          setFullName(e.target.value);
          if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: '' }));
        }}
        error={fieldErrors.fullName}
        leftIcon={<User size={16} />}
        required
      />

      <Input
        label="Email Address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
        }}
        error={fieldErrors.email}
        leftIcon={<Mail size={16} />}
        required
      />

      <Input
        label="Password"
        type={showPassword ? 'text' : 'password'}
        name="password"
        autoComplete="new-password"
        placeholder="Minimum 8 characters"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
        }}
        error={fieldErrors.password}
        leftIcon={<Lock size={16} />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--color-text-secondary)',
              padding: 4,
              display: 'flex',
            }}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
        required
      />

      <PasswordStrengthMeter password={password} />

      <Input
        label="Confirm Password"
        type={showConfirm ? 'text' : 'password'}
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="Re-enter your password"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value);
          if (fieldErrors.confirmPassword) {
            setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }
        }}
        error={fieldErrors.confirmPassword}
        leftIcon={<Lock size={16} />}
        rightElement={
          <button
            type="button"
            onClick={() => setShowConfirm((prev) => !prev)}
            aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--color-text-secondary)',
              padding: 4,
              display: 'flex',
            }}
          >
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        }
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={submitting}
        rightIcon={<ArrowRight size={17} />}
      >
        {submitting ? 'Creating account...' : 'Create Account'}
      </Button>

      <p style={{ textAlign: 'center', fontSize: '0.84375rem', color: 'var(--color-text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--color-forest)', fontWeight: 700 }}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
