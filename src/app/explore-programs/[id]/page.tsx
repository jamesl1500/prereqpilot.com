import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import PublicHeader from '@/components/PublicHeader';
import JsonLd from '@/components/marketing/JsonLd';
import { pageMetadata } from '@/lib/seo';
import PublicFooter from '@/components/PublicFooter';
import styles from '@/styles/modules/pages/explore-program-detail.module.scss';

interface ProgramDetail {
  id: string;
  name: string;
  description: string | null;
  degree_type: string | null;
  field_of_study: string | null;
  program_type: string | null;
  min_overall_gpa: number | null;
  min_prereq_gpa: number | null;
  avg_completion_time: number | null;
  institution: { name: string; short_code: string | null } | null;
  program_required_courses: { course_title: string; is_required: boolean; min_grade: string | null; credits: number }[];
}

async function getProgram(id: string): Promise<ProgramDetail | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('program_requirements')
    .select(`
      id, name, description, degree_type, field_of_study, program_type,
      min_overall_gpa, min_prereq_gpa, avg_completion_time,
      institution:institutions(name, short_code),
      program_required_courses(course_title, is_required, min_grade, credits)
    `)
    .eq('id', id)
    .eq('is_official', true)
    .eq('is_published', true)
    .single();

  if (!data) return null;

  return {
    ...data,
    institution: Array.isArray(data.institution) ? (data.institution[0] ?? null) : (data.institution ?? null),
  } as ProgramDetail;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const program = await getProgram(id);

  if (!program) {
    return { title: 'Program Not Found', robots: { index: false } };
  }

  const title = `${program.name}${program.institution ? ` at ${program.institution.name}` : ''} — Requirements & Eligibility`;
  const description = `See GPA requirements, prerequisites, and eligibility details for ${program.name}${program.institution ? ` at ${program.institution.name}` : ''}. Check your personal eligibility free on PrereqPilot.`;

  return pageMetadata({ title, description, path: `/explore-programs/${program.id}` });
}

export default async function ExploreProgramDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const program = await getProgram(id);

  if (!program) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOccupationalProgram',
    name: program.name,
    description: program.description || undefined,
    provider: program.institution
      ? { '@type': 'CollegeOrUniversity', name: program.institution.name }
      : undefined,
    occupationalCategory: program.field_of_study || undefined,
    programType: program.degree_type || program.program_type || undefined,
  };

  return (
    <div className={styles.container}>
      <JsonLd data={jsonLd} />
      <PublicHeader />

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link href="/explore-programs" className={styles.backLink}>&larr; All Programs</Link>
          <h1 className={styles.title}>{program.name}</h1>
          {program.institution && <p className={styles.institution}>{program.institution.name}</p>}
        </div>
      </header>

      <section className={styles.body}>
        {program.description && <p className={styles.description}>{program.description}</p>}

        <div className={styles.statGrid}>
          {program.min_overall_gpa !== null && (
            <div className={styles.statCard}>
              <span className={styles.statValue}>{Number(program.min_overall_gpa).toFixed(2)}</span>
              <span className={styles.statLabel}>Min. Overall GPA</span>
            </div>
          )}
          {program.min_prereq_gpa !== null && (
            <div className={styles.statCard}>
              <span className={styles.statValue}>{Number(program.min_prereq_gpa).toFixed(2)}</span>
              <span className={styles.statLabel}>Min. Prerequisite GPA</span>
            </div>
          )}
          {program.avg_completion_time !== null && (
            <div className={styles.statCard}>
              <span className={styles.statValue}>{program.avg_completion_time} mo</span>
              <span className={styles.statLabel}>Avg. Completion</span>
            </div>
          )}
        </div>

        {program.program_required_courses.length > 0 && (
          <>
            <h2 className={styles.sectionTitle}>Required Courses</h2>
            <ul className={styles.courseList}>
              {program.program_required_courses.map((c, i) => (
                <li key={i} className={styles.courseItem}>
                  <span>{c.course_title}</span>
                  <span className={styles.courseMeta}>
                    {c.credits} cr{c.min_grade ? ` · min grade ${c.min_grade}` : ''}{!c.is_required ? ' · elective' : ''}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className={styles.cta}>
          <p>Want to know if you personally qualify for {program.name}?</p>
          <Link href="/signup" className={styles.primaryButton}>Check Your Eligibility Free</Link>
          <Link href="/demo" className={styles.secondaryLink}>or try the demo first</Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
