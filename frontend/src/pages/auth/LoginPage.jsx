import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button, Input } from '../../components/common';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { validateEmail } from '../../utils/validators';

/**
 * Sign-in page integrated with POST /api/auth/login and GET /api/users/profile.
 */
export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const errors = {
      email: validateEmail(email),
      password: password ? '' : 'Password is required.',
    };
    setFieldErrors(errors);
    return !errors.email && !errors.password;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const profile = await login({ email: email.trim(), password });
      showToast({
        title: `Welcome back, ${profile.fullName}`,
        message: 'Signed in to your LifeSync workspace.',
        variant: 'success',
      });
      const target = location.state?.from?.pathname || '/dashboard';
      navigate(target, { replace: true });
    } catch (error) {
      setFormError(extractApiError(error, 'Unable to sign in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Sign in to LifeSync</h2>
        <p style={{ marginTop: 4, fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Access your documents, tasks, and upcoming deadlines.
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

      <div>
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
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
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
          <Link
            to="/forgot-password"
            style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-forest)' }}
          >
            Forgot password?
          </Link>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={submitting}
        rightIcon={<ArrowRight size={17} />}
      >
        {submitting ? 'Signing in...' : 'Sign In'}
      </Button>

      <p style={{ textAlign: 'center', fontSize: '0.84375rem', color: 'var(--color-text-secondary)' }}>
        New to LifeSync?{' '}
        <Link to="/register" style={{ color: 'var(--color-forest)', fontWeight: 700 }}>
          Create an account
        </Link>
      </p>
    </form>
  );
}
