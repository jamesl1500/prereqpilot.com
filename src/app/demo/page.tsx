import type { Metadata } from 'next';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import DemoSandbox from './DemoSandbox';
import styles from '@/styles/modules/pages/demo.module.scss';

export const metadata: Metadata = {
  title: 'Free Live Demo, No Signup',
  description:
    'Try PrereqPilot\'s academic planning tools instantly, no signup required. Add sample courses, calculate your GPA, and check eligibility for grad school programs in your browser.',
  alternates: { canonical: 'https://www.prereqpilot.com/demo' },
  openGraph: {
    title: 'Try PrereqPilot Free — No Signup Required',
    description:
      'Experience how PrereqPilot calculates GPA and checks grad school program eligibility with an interactive, no-signup demo.',
    url: 'https://www.prereqpilot.com/demo',
    type: 'website',
  },
};

export default function DemoPage() {
  return (
    <div className={styles.container}>
      <PublicHeader />

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Try PrereqPilot — No Signup Required</h1>
          <p className={styles.subtitle}>
            Add a few courses, watch your GPA update live, and see how eligibility checks work
            against sample programs. Everything here stays in your browser.
          </p>
        </div>
      </header>

      <DemoSandbox />

      <PublicFooter />
    </div>
  );
}
