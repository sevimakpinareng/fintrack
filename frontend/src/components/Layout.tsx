import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '../lib/auth/AuthContext';
import { Logo } from './ui/Logo';
import { ThemeToggle } from './ui/ThemeToggle';
import { LogoutIcon } from './ui/Icons';
import styles from './Layout.module.css';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  // The header stays transparent, part of the page — a hairline only
  // appears once there's content behind it to separate from.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const initial = user?.email?.[0]?.toUpperCase() ?? '?';

  return (
    <div className={styles.shell}>
      <div className={styles.ambient} aria-hidden="true" />
      <header className={styles.header} data-scrolled={scrolled}>
        <div className={styles.headerInner}>
          <Logo compact />
          <div className={styles.right}>
            <ThemeToggle />
            <div className={styles.user}>
              <span className={styles.avatar} aria-hidden="true">
                {initial}
              </span>
              <span className={styles.email} title={user?.email}>
                {user?.email}
              </span>
              <button className={styles.logout} onClick={logout} aria-label="Sign out" title="Sign out">
                <LogoutIcon width={15} height={15} />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
