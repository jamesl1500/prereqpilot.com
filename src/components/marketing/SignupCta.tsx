'use client';

import Link from 'next/link';
import { signupHref, trackEvent } from '@/lib/funnel';
import styles from '@/styles/modules/pages/marketing.module.scss';

interface SignupCtaProps {
  /** Identifies which page or tool sent the visitor, for attribution. */
  source: string;
  title?: string;
  body?: string;
  label?: string;
}

export default function SignupCta({
  source,
  title = 'See where you stand on your real transcript',
  body = 'Create a free account to import your transcript, check program requirements and plan the courses you still need.',
  label = 'Create your free account',
}: SignupCtaProps) {
  return (
    <aside className={styles.cta}>
      <h2>{title}</h2>
      <p>{body}</p>
      <div className={styles.ctaActions}>
        <Link href={signupHref(source)} className={styles.primaryButton} onClick={() => trackEvent('cta_signup', { source })}>
          {label}
        </Link>
        <Link href="/demo" className={styles.ghostButton} onClick={() => trackEvent('cta_demo', { source })}>
          Try the demo first
        </Link>
      </div>
    </aside>
  );
}
