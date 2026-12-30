import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api/client';
import { useAuth } from '../lib/auth/AuthContext';
import { useCountUp } from '../lib/useCountUp';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/Field';
import { Logo } from '../components/ui/Logo';
import { TrendUpIcon, ScaleIcon, SparkleIcon } from '../components/ui/Icons';
import styles from './AuthForm.module.css';

interface AuthFormProps {
  mode: 'login' | 'register';
}

const COPY = {
  login: {
    eyebrow: 'Welcome back',
    title: 'Sign in.',
    subtitle: 'Pick up right where you left off.',
    submit: 'Sign in',
    switchText: "Don't have an account?",
    switchLink: 'Create one',
    switchTo: '/register',
  },
  register: {
    eyebrow: 'Personal finance, done simply',
    title: 'Every euro, tracked.',
    subtitle: 'Create an account — it takes less than a minute.',
    submit: 'Create account',
    switchText: 'Already have an account?',
    switchLink: 'Sign in',
    switchTo: '/login',
  },
} as const;

function HeroVisual() {
  const spent = useCountUp(1240, 1100);

  return (
    <div className={`${styles.visual} dotGrid`}>
      <div className={styles.visualInner}>
        <div className={styles.brand}>
          <Logo />
        </div>

        <span className={styles.kicker}>WEB-BASED EXPENSE TRACKING</span>

        <h1 className={styles.heroTitle}>
          Know where
          <br />
          every euro goes.
        </h1>
      </div>

      <div className={styles.rule} />

      <div className={styles.bottomRow}>
        <p className={styles.heroSubtitle}>
          Track spending, set budgets, and see your month at a glance —
          without a spreadsheet.
        </p>

        <div className={styles.statCard}>
          <div className={styles.statHead}>
            <span className={styles.statEyebrow}>
              <ScaleIcon /> Budget this month
            </span>
            <span className={styles.statBadge}>
              <SparkleIcon /> On track
            </span>
          </div>
          <div className={styles.statFigure}>
            €{spent.toFixed(0)}
            <span className={styles.statOf}> of €2,000</span>
          </div>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: '62%' }} />
          </div>
          <div className={styles.statFoot}>
            <TrendUpIcon /> 38% left · 9 days to go
          </div>
        </div>
      </div>
    </div>
  );
}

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
      <HeroVisual />

      <div className={styles.formSide}>
        <div className={`${styles.card} fadeInUp`}>
          <span className={styles.formKicker}>{copy.eyebrow}</span>
          <h2 className={styles.formTitle}>{copy.title}</h2>
          <p className={styles.formSubtitle}>{copy.subtitle}</p>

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
      </div>
    </div>
  );
}
