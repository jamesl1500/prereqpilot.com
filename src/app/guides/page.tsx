import Link from 'next/link';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import { GUIDES } from '@/content/guides';
import { pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const metadata = pageMetadata({
  title: 'Prerequisite and Application Planning Guides',
  description: 'Practical guides on science GPA, scheduling prerequisites, retaking classes and preparing health-professions applications.',
  path: '/guides',
});

export default function GuidesPage() {
  return (
    <MarketingPage
      title="Planning guides"
      intro="Short, practical answers to the questions that decide your timeline."
      crumbs={[{ name: 'Guides', path: '/guides' }]}
    >
      <div className={styles.grid}>
        {GUIDES.map((guide) => (
          <Link key={guide.slug} href={`/guides/${guide.slug}`} className={styles.card}>
            <h2>{guide.title}</h2>
            <p>{guide.description}</p>
            <span className={styles.cardLink}>{guide.readMinutes} min read →</span>
          </Link>
        ))}
      </div>
      <SignupCta source="guides-hub" />
    </MarketingPage>
  );
}
