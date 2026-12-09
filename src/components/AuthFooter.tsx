import Link from 'next/link';
import styles from '@/styles/modules/components/auth-footer.module.scss';
import { APP_VERSION, APP_VERSION_STATUS } from '@/lib/config';

export function AuthFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <p>
          &copy; 2026 PrereqPilot · {APP_VERSION_STATUS} ({APP_VERSION}) · Created by{' '}
          <Link href="https://lattentechnologies.com">Latten Technologies, LLC</Link>
        </p>
        <nav aria-label="Footer" className={styles.footerLinks}>
          <Link href="/roadmap">Roadmap</Link>
          <Link href="/transcript">Transcript</Link>
          <Link href="/help">Help</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
