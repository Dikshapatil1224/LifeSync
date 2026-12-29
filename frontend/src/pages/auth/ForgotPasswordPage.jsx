import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, Mail } from 'lucide-react';
import { Button, DemoBadge, Input } from '../../components/common';
import { useToast } from '../../hooks/useToast';
import { validateEmail } from '../../utils/validators';

/**
 * Forgot Password UI explicitly marked as a frontend prototype because the backend
 * does not yet expose a password-reset endpoint.
 */
export function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const emailError = validateEmail(email);
    setError(emailError);
    if (emailError) return;

    setSubmitted(true);
    showToast({
      title: 'Prototype Preview',
      message: 'Password reset emails are not active on the backend yet.',
      variant: 'info',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Link
          to="/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'var(--color-forest)',
          }}
        >
          <ArrowLeft size={15} />
          <span>Back to Sign In</span>
        </Link>
        <DemoBadge label="Frontend Prototype" />
      </div>

      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Reset your password</h2>
        <p style={{ marginTop: 4, fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
          Enter your email address to preview the password recovery workflow.
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          padding: '11px 13px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-champagne-soft)',
          border: '1px solid rgba(201, 173, 125, 0.45)',
          color: 'var(--color-forest-deep)',
          fontSize: '0.8125rem',
          lineHeight: 1.5,
        }}
      >
        <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Prototype Notice:</strong> The Spring Boot backend does not currently provide a
          password reset endpoint. No real email will be dispatched.
        </span>
      </div>

      {submitted ? (
        <div
          style={{
            padding: 18,
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-success-soft)',
            color: 'var(--color-forest-deep)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
            <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} />
            <span>Prototype request simulated</span>
          </div>
          <p style={{ fontSize: '0.84375rem', color: 'var(--color-text-secondary)' }}>
            When backend email recovery is enabled, instructions for <strong>{email}</strong> would
            be sent here.
          </p>
          <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
            Try another email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input
            label="Account Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            error={error}
            leftIcon={<Mail size={16} />}
            required
          />
          <Button type="submit" variant="primary" size="lg" fullWidth>
            Simulate Reset Link
          </Button>
        </form>
      )}
    </div>
  );
}
