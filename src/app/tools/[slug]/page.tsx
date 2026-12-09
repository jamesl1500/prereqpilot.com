import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import MarketingPage from '@/components/marketing/MarketingPage';
import SignupCta from '@/components/marketing/SignupCta';
import JsonLd from '@/components/marketing/JsonLd';
import GpaCalculator from '@/components/tools/GpaCalculator';
import TargetGpaCalculator from '@/components/tools/TargetGpaCalculator';
import PrerequisiteChecker from '@/components/tools/PrerequisiteChecker';
import { TOOLS, Tool } from '@/content/tools';
import { absoluteUrl, pageMetadata } from '@/lib/seo';
import styles from '@/styles/modules/pages/marketing.module.scss';

const WIDGETS: Record<Tool['slug'], React.ReactNode> = {
  'gpa-calculator': <GpaCalculator focus="overall" />,
  'science-gpa-calculator': <GpaCalculator focus="science" />,
  'target-gpa-calculator': <TargetGpaCalculator />,
  'prerequisite-checker': <PrerequisiteChecker />,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return {};
  return pageMetadata({ title: tool.metaTitle, description: tool.description, path: `/tools/${tool.slug}` });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) notFound();

  return (
    <MarketingPage
      title={tool.name}
      intro={tool.description}
      eyebrow="Free · no signup"
      crumbs={[
        { name: 'Free tools', path: '/tools' },
        { name: tool.shortName, path: `/tools/${tool.slug}` },
      ]}
    >
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: tool.name,
          url: absoluteUrl(`/tools/${tool.slug}`),
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }}
      />

      {WIDGETS[tool.slug]}

      <section className={`${styles.section} ${styles.prose}`}>
        {tool.explainer.map((block) => (
          <div key={block.heading}>
            <h2>{block.heading}</h2>
            <p>{block.body}</p>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2>More free tools</h2>
        <ul className={styles.chips}>
          {TOOLS.filter((t) => t.slug !== tool.slug).map((t) => (
            <li key={t.slug}>
              <Link href={`/tools/${t.slug}`}>{t.shortName}</Link>
            </li>
          ))}
        </ul>
      </section>

      <SignupCta
        source={`tool-${tool.slug}`}
        title="Keep your numbers and plan what is next"
        body="Create a free account and import the courses you entered here, then check them against real programs."
      />
    </MarketingPage>
  );
}
