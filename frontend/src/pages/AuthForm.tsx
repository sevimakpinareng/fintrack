import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api/client';
import { useAuth } from '../lib/auth/AuthContext';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/Field';
import { Logo } from '../components/ui/Logo';
import styles from './AuthForm.module.css';

interface AuthFormProps {
  mode: 'login' | 'register';
}

const COPY = {
  login: {
    title: 'Welcome back',
    subtitle: 'Sign in to your FinTrack account.',
    submit: 'Sign in',
    switchText: "Don't have an account?",
    switchLink: 'Create one',
    switchTo: '/register',
  },
  register: {
    title: 'Create your account',
    subtitle: 'Start tracking your spending in minutes.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchTo: '/login',
  },
} as const;

export function AuthForm({ mode }: AuthFormProps) {
  const copy = COPY[mode];
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          setFieldErrors({
            email: err.fieldErrors.email?.[0],
            password: err.fieldErrors.password?.[0],
          });
        }
        // Show the top-level message unless it's purely field validation.
        if (!err.fieldErrors || err.status !== 400) setFormError(err.message);
        else if (!err.fieldErrors.email && !err.fieldErrors.password) setFormError(err.message);
      } else {
        setFormError('Unable to reach the server. Is the backend running?');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <Logo />
        </div>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>

        {formError && (
          <div className={styles.alert} role="alert">
            {formError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <InputField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            required
          />
          <InputField
            label="Password"
            type="password"
            name="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            hint={mode === 'register' ? 'Use at least 8 characters.' : undefined}
            required
          />
          <Button type="submit" block loading={submitting}>
            {copy.submit}
          </Button>
        </form>

        <p className={styles.switch}>
          {copy.switchText} <Link to={copy.switchTo}>{copy.switchLink}</Link>
        </p>
      </div>
      <p className={styles.footnote}>Personal finance & spending analytics</p>
    </div>
  );
}
