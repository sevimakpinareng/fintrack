import { MoonIcon, SunIcon } from './Icons';
import { useTheme } from '../../lib/useTheme';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      data-on={isDark}
    >
      <span className={styles.track}>
        <span className={styles.thumb}>{isDark ? <MoonIcon width={13} height={13} /> : <SunIcon width={13} height={13} />}</span>
      </span>
    </button>
  );
}
