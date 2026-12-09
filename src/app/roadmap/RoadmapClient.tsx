'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { Check, Circle, Sparkles } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useToast } from '@/components/shared/Toast';
import { createClient } from '@/lib/supabase/client';
import { evaluateRequirements } from '@/lib/prereq-match';
import { saveRoadmapAsPlan, ProgramOption } from '@/services/roadmap-service';
import type { Roadmap } from '@/services/ai-advisor-service';
import type { StudentCourse } from '@/services/student-record';
import styles from '@/styles/modules/pages/roadmap.module.scss';

const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'] as const;

/** The next regular term after the given date. */
export function nextTerm(date: Date): { season: (typeof SEASONS)[number]; year: number } {
  return date.getUTCMonth() < 7
    ? { season: 'Fall', year: date.getUTCFullYear() }
    : { season: 'Spring', year: date.getUTCFullYear() + 1 };
}

interface Props {
  user: User;
  programs: ProgramOption[];
  courses: StudentCourse[];
  today: string;
}

export default function RoadmapClient({ user, programs, courses, today }: Props) {
  const router = useRouter();
  const { showToast } = useToast();
  const initial = nextTerm(new Date(today));

  const [programId, setProgramId] = useState(programs[0]?.id ?? '');
  const [startSeason, setStartSeason] = useState(initial.season);
  const [startYear, setStartYear] = useState(initial.year);
  const [maxCredits, setMaxCredits] = useState(12);
  const [includeSummer, setIncludeSummer] = useState(false);
  const [result, setResult] = useState<{ programId: string; roadmap: Roadmap } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'generate' | 'save' | null>(null);

  const program = programs.find((p) => p.id === programId);
  const progress = evaluateRequirements(
    program?.courses ?? [],
    courses.map((c) => ({ course_title: c.title, grade_value: c.gradeValue }))
  );
  const roadmap = result && result.programId === programId ? result.roadmap : null;

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setBusy('generate');
    try {
      const response = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId, startSeason, startYear, maxCreditsPerTerm: maxCredits, includeSummer }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not generate a roadmap');
      setResult({ programId, roadmap: data.roadmap });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    if (!program || !roadmap) return;
    setBusy('save');
    try {
      const planId = await saveRoadmapAsPlan(createClient(), user.id, program, roadmap);
      showToast('Saved to your plans', 'success');
      router.push(`/plans/${planId}`);
    } catch (err) {
      showToast((err as Error).message, 'error');
      setBusy(null);
    }
  }

  return (
    <DashboardLayout user={user}>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1>Roadmap</h1>
          <p>See what a program still needs and schedule it term by term.</p>
        </header>

        {programs.length === 0 ? (
          <div className={styles.empty}>
            <h2>Add a program first</h2>
            <p>Add a program and its required courses, then come back to build your schedule.</p>
            <Link href="/programs" className={styles.primary}>
              Add a program
            </Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <section className={styles.panel}>
              <label className={styles.field}>
                Target program
                <select value={programId} onChange={(e) => setProgramId(e.target.value)}>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.institution ? ` (${p.institution})` : ''}
                    </option>
                  ))}
                </select>
              </label>

              {program && program.courses.length === 0 ? (
                <p className={styles.muted}>
                  This program has no required courses listed yet.{' '}
                  <Link href={`/programs/${program.id}`}>Add them</Link>.
                </p>
              ) : (
                <>
                  <p className={styles.summary}>
                    <strong>
                      {progress.met.length} of {program?.courses.length}
                    </strong>{' '}
                    requirements met
                  </p>
                  <progress value={progress.met.length} max={program?.courses.length || 1} aria-label="Requirements met" />
                  <ul className={styles.requirements}>
                    {progress.met.map(({ requirement, course }, index) => (
                      <li key={`met-${index}`} className={styles.met}>
                        <Check size={16} aria-label="Met" />
                        <span>{requirement.course_title}</span>
                        <em>{course.course_title}</em>
                      </li>
                    ))}
                    {progress.missing.map((requirement, index) => (
                      <li key={`missing-${index}`}>
                        <Circle size={16} aria-label="Missing" />
                        <span>{requirement.course_title}</span>
                        <em>{requirement.min_grade ? `min ${requirement.min_grade}` : `${requirement.credits || '?'} cr`}</em>
                      </li>
                    ))}
                  </ul>
                  <p className={styles.muted}>Matched by course title. Confirm substitutions with the program.</p>
                </>
              )}
            </section>

            <section className={styles.panel}>
              <h2>Schedule what is left</h2>
              <form className={styles.form} onSubmit={generate}>
                <label className={styles.field}>
                  Start term
                  <select value={startSeason} onChange={(e) => setStartSeason(e.target.value as typeof startSeason)}>
                    {SEASONS.map((season) => (
                      <option key={season}>{season}</option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  Year
                  <input type="number" min={2020} max={2100} value={startYear} onChange={(e) => setStartYear(Number(e.target.value))} />
                </label>
                <label className={styles.field}>
                  Max credits per term
                  <input type="number" min={3} max={24} value={maxCredits} onChange={(e) => setMaxCredits(Number(e.target.value))} />
                </label>
                <label className={styles.checkbox}>
                  <input type="checkbox" checked={includeSummer} onChange={(e) => setIncludeSummer(e.target.checked)} />
                  Include summer terms
                </label>
                <button type="submit" className={styles.primary} disabled={busy !== null || progress.missing.length === 0}>
                  <Sparkles size={16} aria-hidden="true" />
                  {busy === 'generate' ? 'Planning…' : 'Generate schedule'}
                </button>
              </form>

              {program && program.courses.length > 0 && progress.missing.length === 0 && (
                <p className={styles.success}>Every listed course is covered. Check GPA minimums and deadlines next.</p>
              )}
              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              {roadmap && (
                <div className={styles.result} aria-live="polite">
                  <p>{roadmap.summary}</p>
                  <ol className={styles.terms}>
                    {roadmap.terms.map((term) => (
                      <li key={`${term.season}-${term.year}`}>
                        <h3>
                          {term.season} {term.year}
                          <span>{term.courses.reduce((sum, c) => sum + c.credits, 0)} cr</span>
                        </h3>
                        <ul>
                          {term.courses.map((course) => (
                            <li key={course.title}>
                              <strong>{course.title}</strong>
                              <small>{course.reason}</small>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                  {roadmap.cautions.length > 0 && (
                    <div className={styles.cautions}>
                      <h3>Verify before registering</h3>
                      <ul>
                        {roadmap.cautions.map((caution) => (
                          <li key={caution}>{caution}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <button type="button" className={styles.primary} onClick={save} disabled={busy !== null}>
                    {busy === 'save' ? 'Saving…' : 'Save to my plans'}
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
