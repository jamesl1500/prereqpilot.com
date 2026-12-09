import Link from 'next/link';
import styles from '@/styles/modules/components/auth-footer.module.scss';
import { APP_VERSION, APP_VERSION_STATUS } from '@/lib/config';

export function InstitutionFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <p>
          &copy; 2026 PrereqPilot · {APP_VERSION_STATUS} ({APP_VERSION}) · Created by{' '}
          <Link href="https://lattentechnologies.com">Latten Technologies, LLC</Link>
        </p>
        <nav aria-label="Footer" className={styles.footerLinks}>
          <Link href="/institution/dashboard">Dashboard</Link>
          <Link href="/institution/programs">Programs</Link>
          <Link href="/institution/courses">Courses</Link>
          <Link href="/institution/staff">Staff</Link>
          <Link href="/institution/profile">Profile</Link>
          <Link href="/institution/settings">Settings</Link>
          <Link href="/help">Help Center</Link>
          <Link href="/contact">Contact Us</Link>
        </nav>
      </div>
    </footer>
  );
}
