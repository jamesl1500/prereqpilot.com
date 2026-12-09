import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import JsonLd from '@/components/marketing/JsonLd';
import { GUIDES, getGuide } from '@/content/guides';
import { SITE_NAME, SITE_URL, absoluteUrl, pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return pageMetadata({ title: guide.title, description: guide.description, path: `/guides/${guide.slug}`, type: 'article' });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  return (
    <MarketingPage
      title={guide.title}
      intro={guide.description}
      eyebrow={`${guide.readMinutes} min read`}
      crumbs={[
        { name: 'Guides', path: '/guides' },
        { name: guide.title, path: `/guides/${guide.slug}` },
      ]}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: guide.title,
          description: guide.description,
          dateModified: guide.updated,
          mainEntityOfPage: absoluteUrl(`/guides/${guide.slug}`),
          author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
          publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        }}
      />

      <article className={styles.prose}>
        {guide.sections.map((section) => (
          <section key={section.heading} className={styles.section}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets && (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <p className={styles.note}>
          General guidance only. Rules differ by program and application service. Updated{' '}
          <time dateTime={guide.updated}>{guide.updated}</time>.
        </p>
      </article>

      <section className={styles.section}>
        <h2>Keep going</h2>
        <ul className={styles.chips}>
          {guide.related.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <SignupCta source={`guide-${guide.slug}`} />
    </MarketingPage>
  );
}
