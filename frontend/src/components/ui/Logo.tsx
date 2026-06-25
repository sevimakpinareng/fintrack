import styles from './Logo.module.css';

// Wordmark + mark. The mark is a small upward bar-chart motif, nodding to the
// app's spending-analytics purpose.
export function Logo() {
  return (
    <span className={styles.logo}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect width="26" height="26" rx="7" fill="var(--primary)" />
        <rect x="6" y="13" width="3.4" height="7" rx="1.2" fill="#fff" opacity="0.7" />
        <rect x="11.3" y="9" width="3.4" height="11" rx="1.2" fill="#fff" opacity="0.85" />
        <rect x="16.6" y="6" width="3.4" height="14" rx="1.2" fill="#fff" />
      </svg>
      <span className={styles.word}>
        Fin<span className={styles.accent}>Track</span>
      </span>
    </span>
  );
}
