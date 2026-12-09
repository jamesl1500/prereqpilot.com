import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import JsonLd from '@/components/marketing/JsonLd';
import PrerequisiteChecker from '@/components/tools/PrerequisiteChecker';
import { CONTENT_REVIEWED, PATHWAYS, getPathway } from '@/content/pathways';
import { faqSchema, pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const dynamicParams = false;

export function generateStaticParams() {
  return PATHWAYS.map((pathway) => ({ slug: pathway.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const pathway = getPathway((await params).slug);
  if (!pathway) return {};
  return pageMetadata({ title: pathway.metaTitle, description: pathway.description, path: `/pathways/${pathway.slug}` });
}

export default async function PathwayPage({ params }: { params: Promise<{ slug: string }> }) {
  const pathway = getPathway((await params).slug);
  if (!pathway) notFound();

  return (
    <MarketingPage
      title={`${pathway.name} prerequisites`}
      intro={pathway.intro}
      eyebrow={pathway.degree}
      crumbs={[
        { name: 'Pathways', path: '/pathways' },
        { name: pathway.name, path: `/pathways/${pathway.slug}` },
      ]}
    >
      <JsonLd data={faqSchema(pathway.faqs)} />

      <section>
        <h2 className={styles.srOnly}>Checklist</h2>
        <PrerequisiteChecker pathwaySlug={pathway.slug} />
        <p className={styles.note}>
          A typical list, not any one school’s requirements. Confirm with each program and with{' '}
          <a href={pathway.applicationService.url} target="_blank" rel="noopener noreferrer">
            {pathway.applicationService.name}
          </a>
          . Last reviewed <time dateTime={CONTENT_REVIEWED}>{CONTENT_REVIEWED}</time>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Beyond coursework</h2>
        <ul className={styles.chips}>
          {pathway.beyondCoursework.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Planning advice</h2>
        <div className={styles.grid}>
          {pathway.tips.map((tip) => (
            <div key={tip.title} className={styles.card}>
              <h3>{tip.title}</h3>
              <p>{tip.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Questions</h2>
        <div className={styles.faq}>
          {pathway.faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>Other pathways</h2>
        <ul className={styles.chips}>
          {PATHWAYS.filter((p) => p.slug !== pathway.slug).map((p) => (
            <li key={p.slug}>
              <Link href={`/pathways/${p.slug}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <SignupCta source={`pathway-${pathway.slug}`} />
    </MarketingPage>
  );
}
