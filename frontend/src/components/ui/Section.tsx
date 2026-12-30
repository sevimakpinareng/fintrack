import type { ReactNode } from 'react';
import styles from './Section.module.css';

interface SectionProps {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

// A boxless alternative to Card: a hairline rule + label, content sitting
// directly on the page. Used where a drop-shadowed white box would just
// add to the "stack of cards" look — the content provides its own
// structure (a ranked list, a ledger table).
export function Section({ eyebrow, title, action, children, className }: SectionProps) {
  return (
    <section className={[styles.section, className ?? ''].filter(Boolean).join(' ')}>
      <header className={styles.header}>
        <div>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h2 className={styles.title}>{title}</h2>
        </div>
        {action}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
