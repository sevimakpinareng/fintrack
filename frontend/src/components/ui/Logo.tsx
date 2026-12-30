import styles from './Logo.module.css';

// Wordmark + mark. The ascending bars carry the single accent color —
// the one confident hue in the whole product.
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={styles.logo}>
      <svg width="28" height="28" viewBox="0 0 26 26" fill="none" aria-hidden="true" className={styles.mark}>
        <rect width="26" height="26" rx="7" fill="var(--surface-2)" stroke="var(--border-strong)" />
        <rect x="6" y="13" width="3.4" height="7" rx="1.2" fill="var(--primary)" opacity="0.55" />
        <rect x="11.3" y="9" width="3.4" height="11" rx="1.2" fill="var(--primary)" opacity="0.78" />
        <rect x="16.6" y="6" width="3.4" height="14" rx="1.2" fill="var(--primary)" />
      </svg>
      {!compact && (
        <span className={styles.word}>
          Fin<span className={styles.accent}>Track</span>
        </span>
      )}
    </span>
  );
}
