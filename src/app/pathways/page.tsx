import Link from 'next/link';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import { PATHWAYS } from '@/content/pathways';
import { pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const metadata = pageMetadata({
  title: 'Health Professions Prerequisites by Pathway',
  description: 'Typical prerequisite checklists for pre-med, PA, nursing, physical therapy, pharmacy, dental, veterinary and OT programs.',
  path: '/pathways',
});

export default function PathwaysPage() {
  return (
    <MarketingPage
      title="Prerequisites by pathway"
      intro="Typical coursework, application service and planning advice for each health profession."
      crumbs={[{ name: 'Pathways', path: '/pathways' }]}
    >
      <div className={styles.grid}>
        {PATHWAYS.map((pathway) => (
          <Link key={pathway.slug} href={`/pathways/${pathway.slug}`} className={styles.card}>
            <h2>{pathway.name}</h2>
            <p>
              {pathway.degree} · {pathway.courses.length} typical prerequisites
            </p>
            <span className={styles.cardLink}>View checklist →</span>
          </Link>
        ))}
      </div>
      <SignupCta source="pathways-hub" />
    </MarketingPage>
  );
}
