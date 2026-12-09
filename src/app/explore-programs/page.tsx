import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import PublicHeader from '@/components/PublicHeader';
import JsonLd from '@/components/marketing/JsonLd';
import PublicFooter from '@/components/PublicFooter';
import styles from '@/styles/modules/pages/explore-programs.module.scss';

export const metadata: Metadata = {
  title: 'Explore Program Requirements',
  description:
    'Browse graduate and college programs, their GPA requirements, and prerequisites from institutions on PrereqPilot. Free to explore, no signup required.',
  alternates: { canonical: 'https://www.prereqpilot.com/explore-programs' },
  openGraph: {
    title: 'Explore Grad School & College Programs — PrereqPilot',
    description:
      'Browse programs and their GPA/prerequisite requirements from institutions nationwide. Free to explore, no signup required.',
    url: 'https://www.prereqpilot.com/explore-programs',
    type: 'website',
  },
};

interface ExploreProgram {
  id: string;
  name: string;
  degree_type: string | null;
  field_of_study: string | null;
  min_overall_gpa: number | null;
  institution: { name: string; short_code: string | null } | null;
}

export default async function ExploreProgramsPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from('program_requirements')
    .select('id, name, degree_type, field_of_study, min_overall_gpa, institution:institutions(name, short_code)')
    .eq('is_official', true)
    .eq('is_published', true)
    .order('name')
    .limit(100);

  const programs: ExploreProgram[] = (data || []).map((p) => ({
    ...p,
    institution: Array.isArray(p.institution) ? (p.institution[0] ?? null) : (p.institution ?? null),
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: programs.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `https://www.prereqpilot.com/explore-programs/${p.id}`,
      name: `${p.name}${p.institution ? ` — ${p.institution.name}` : ''}`,
    })),
  };

  return (
    <div className={styles.container}>
      <JsonLd data={jsonLd} />
      <PublicHeader />

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Explore Programs</h1>
          <p className={styles.subtitle}>
            Browse published programs and see GPA requirements at a glance. Sign up to check your
            personal eligibility and build a full academic plan.
          </p>
        </div>
      </header>

      <section className={styles.grid}>
        {programs.length === 0 && (
          <p className={styles.empty}>No published programs available yet. Check back soon.</p>
        )}
        {programs.map((program) => (
          <Link
            key={program.id}
            href={`/explore-programs/${program.id}`}
            className={styles.card}
          >
            <span className={styles.cardBadge}>{program.degree_type || program.field_of_study || 'Program'}</span>
            <h2 className={styles.cardTitle}>{program.name}</h2>
            {program.institution && (
              <p className={styles.cardInstitution}>{program.institution.name}</p>
            )}
            {program.min_overall_gpa !== null && (
              <p className={styles.cardGpa}>Min. Overall GPA: {Number(program.min_overall_gpa).toFixed(2)}</p>
            )}
          </Link>
        ))}
      </section>

      <div className={styles.footerCta}>
        <p>Want to see if you personally qualify?</p>
        <Link href="/signup" className={styles.primaryButton}>Create Your Free Account</Link>
        <Link href="/demo" className={styles.secondaryLink}>or try the demo first</Link>
      </div>

      <PublicFooter />
    </div>
  );
}
