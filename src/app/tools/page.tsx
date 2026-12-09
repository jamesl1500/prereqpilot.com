import Link from 'next/link';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import { TOOLS } from '@/content/tools';
import { pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const metadata = pageMetadata({
  title: 'Free GPA Calculators and Prerequisite Tools',
  description: 'GPA, science GPA and target GPA calculators plus a prerequisite checker for health-professions applicants. Free, no signup.',
  path: '/tools',
});

export default function ToolsPage() {
  return (
    <MarketingPage
      title="Free tools for pre-health students"
      intro="Quick answers without an account. Anything you type stays in your browser."
      crumbs={[{ name: 'Free tools', path: '/tools' }]}
    >
      <div className={styles.grid}>
        {TOOLS.map((tool) => (
          <Link key={tool.slug} href={`/tools/${tool.slug}`} className={styles.card}>
            <h2>{tool.name}</h2>
            <p>{tool.description}</p>
            <span className={styles.cardLink}>Open tool →</span>
          </Link>
        ))}
      </div>
      <SignupCta source="tools-hub" />
    </MarketingPage>
  );
}
