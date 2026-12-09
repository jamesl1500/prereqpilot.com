import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CalendarRange, Check, ClipboardList, Circle, FileText, GraduationCap, Sparkles, TrendingUp } from 'lucide-react';
import styles from '@/styles/modules/pages/home.module.scss';
import { createClient } from '@/lib/supabase/server';
import PublicHeader from '@/components/PublicHeader';
import PublicFooter from '@/components/PublicFooter';
import JsonLd from '@/components/marketing/JsonLd';
import { SITE_URL, faqSchema, pageMetadata } from '@/lib/seo';
import { PATHWAYS } from '@/content/pathways';
import { TOOLS } from '@/content/tools';
import { FAQS } from '@/content/faq';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'PrereqPilot: Prerequisite Tracker & Grad School Planner',
    description:
      'Track prerequisites and science GPA, see what each program still requires, and plan your terms. Free calculators for pre-med, pre-PA, nursing and more.',
    path: '/',
  }),
  title: { absolute: 'PrereqPilot: Prerequisite Tracker & Grad School Planner' },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'PrereqPilot' },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'PrereqPilot',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/primary_logo.png` },
      contactPoint: { '@type': 'ContactPoint', email: 'support@prereqpilot.com', contactType: 'customer support' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'PrereqPilot',
      url: SITE_URL,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
    },
  ],
};

const FEATURES = [
  { icon: FileText, title: 'Transcript import', text: 'Upload a PDF and your courses, credits and grades are read for you to review.' },
  { icon: ClipboardList, title: 'Requirement checks', text: 'See which prerequisites are met, which are missing and where a minimum grade falls short.' },
  { icon: CalendarRange, title: 'Term-by-term roadmap', text: 'Turn what is missing into a schedule that respects sequences and your credit limit.' },
  { icon: TrendingUp, title: 'GPA scenarios', text: 'Test a retake or a heavy semester before you commit to it.' },
  { icon: GraduationCap, title: 'Application tracker', text: 'Keep deadlines, stages and checklists for every program in one list.' },
  { icon: Sparkles, title: 'AI advisor', text: 'Ask questions about your own record. Powered by Claude, with answers you should verify.' },
];

const STEPS = [
  { title: 'Add your courses', text: 'Upload a transcript or type them in.' },
  { title: 'Pick target programs', text: 'Import requirements from a program page or choose a published one.' },
  { title: 'Plan what is left', text: 'Schedule missing courses and track each application.' },
];

const PREVIEW = [
  { name: 'General Chemistry II', done: true, note: 'A-' },
  { name: 'Anatomy & Physiology I', done: true, note: 'B+' },
  { name: 'Statistics', done: true, note: 'A' },
  { name: 'Microbiology', done: false, note: 'Planned: Spring' },
  { name: 'Organic Chemistry I', done: false, note: 'Not scheduled' },
];

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const faqs = FAQS.slice(0, 4);
  const primary = user
    ? { href: '/dashboard', label: 'Go to your dashboard' }
    : { href: '/signup?from=home-hero', label: 'Get started free' };

  return (
    <div className={styles.container}>
      <JsonLd data={jsonLd} />
      <JsonLd data={faqSchema(faqs)} />
      <PublicHeader user={user} />

      <main id="main-content">
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}>For pre-health and grad-school bound students</p>
            <h1 className={styles.heroTitle}>Know exactly what stands between you and your program.</h1>
            <p className={styles.heroSubtitle}>
              PrereqPilot tracks your prerequisites and science GPA, shows what each program still needs, and helps you
              schedule the rest.
            </p>
            <div className={styles.heroCta}>
              <Link href={primary.href} className={styles.primaryButton}>
                {primary.label} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/tools" className={styles.secondaryButton}>
                Try the free calculators
              </Link>
            </div>
          </div>

          <figure className={styles.preview}>
            <figcaption>Example: nursing prerequisites</figcaption>
            <ul>
              {PREVIEW.map((row) => (
                <li key={row.name} className={row.done ? styles.done : undefined}>
                  {row.done ? <Check size={16} aria-label="Complete" /> : <Circle size={16} aria-label="Remaining" />}
                  <span>{row.name}</span>
                  <em>{row.note}</em>
                </li>
              ))}
            </ul>
          </figure>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Free tools, no account needed</h2>
          <div className={styles.toolGrid}>
            {TOOLS.map((tool) => (
              <Link key={tool.slug} href={`/tools/${tool.slug}`} className={styles.card}>
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Everything between your first lab and your last application</h2>
          <div className={styles.featureGrid}>
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className={styles.card}>
                <span className={styles.featureIcon}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((step) => (
              <li key={step.title} className={styles.card}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Start with your pathway</h2>
          <ul className={styles.pathways}>
            {PATHWAYS.map((pathway) => (
              <li key={pathway.slug}>
                <Link href={`/pathways/${pathway.slug}`}>{pathway.name}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Common questions</h2>
          <div className={styles.faq}>
            {faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
            <Link href="/faq">All questions</Link>
          </div>
        </section>

        <section className={styles.cta}>
          <h2>Ready to plan your next term?</h2>
          <p>Add your courses, pick a program and see exactly what is left.</p>
          <Link href={user ? '/roadmap' : '/signup?from=home-footer'} className={styles.ctaButton}>
            {user ? 'Build your roadmap' : 'Create your free account'}
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
