import type { ReactNode } from 'react';
import { useAuth } from '../lib/auth/AuthContext';
import { Logo } from './ui/Logo';
import styles from './Layout.module.css';

export function Layout({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Logo />
          <div className={styles.right}>
            {actions}
            <div className={styles.user}>
              <span className={styles.email} title={user?.email}>
                {user?.email}
              </span>
              <button className={styles.logout} onClick={logout}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
