'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { calculateOverallGPA, gradeToGPA } from '@/services/course-service';
import { useGuestCourses } from '@/lib/useGuestCourses';
import { signupHref } from '@/lib/funnel';
import styles from '@/styles/modules/pages/demo.module.scss';

interface DemoCourse {
  id: string;
  title: string;
  credits: number;
  grade: string;
}

interface SampleProgram {
  id: string;
  name: string;
  institution: string;
  minOverallGpa: number;
}

const SEED_COURSES: DemoCourse[] = [
  { id: 'seed-1', title: 'General Chemistry I', credits: 4, grade: 'A-' },
  { id: 'seed-2', title: 'Human Anatomy & Physiology I', credits: 4, grade: 'B+' },
  { id: 'seed-3', title: 'Statistics for Health Sciences', credits: 3, grade: 'A' },
];

const SAMPLE_PROGRAMS: SampleProgram[] = [
  { id: 'p1', name: 'Nursing (BSN)', institution: 'Sample State University', minOverallGpa: 3.0 },
  { id: 'p2', name: 'Physician Assistant Studies', institution: 'Sample Health Sciences College', minOverallGpa: 3.5 },
  { id: 'p3', name: 'Physical Therapy (DPT)', institution: 'Sample Regional University', minOverallGpa: 3.2 },
];

const GRADE_OPTIONS = Object.keys(gradeToGPA);

export default function DemoSandbox() {
  const [saved, setCourses] = useGuestCourses();
  // Sample rows show until the visitor changes something.
  const [touched, setTouched] = useState(false);
  const courses = saved.length > 0 || touched ? saved : SEED_COURSES;
  const [title, setTitle] = useState('');
  const [credits, setCredits] = useState('3');
  const [grade, setGrade] = useState('A');

  const overallGPA = useMemo(
    () => calculateOverallGPA(courses.map((c) => ({ grade: c.grade, credits: c.credits }))),
    [courses]
  );

  const totalCredits = useMemo(
    () => courses.reduce((sum, c) => sum + c.credits, 0),
    [courses]
  );

  function handleAddCourse(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const newCourse: DemoCourse = {
      id: `guest-${Date.now()}`,
      title: title.trim(),
      credits: Number(credits) || 0,
      grade,
    };

    setTouched(true);
    setCourses([...courses, newCourse]);
    setTitle('');
    setCredits('3');
    setGrade('A');
  }

  function handleRemoveCourse(id: string) {
    setTouched(true);
    setCourses(courses.filter((c) => c.id !== id));
  }

  function handleReset() {
    setTouched(false);
    setCourses(SEED_COURSES);
  }

  return (
    <div className={styles.sandbox}>
      <div className={styles.guestBanner}>
        <span>
          🧪 You&apos;re in <strong>Guest Mode</strong> — your data stays in this browser only and won&apos;t be saved.
        </span>
        <Link href={signupHref('demo')} className={styles.bannerCta}>
          Sign Up to Save Your Progress
        </Link>
      </div>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Your Courses</h2>

          <form className={styles.courseForm} onSubmit={handleAddCourse}>
            <input
              className={styles.input}
              placeholder="Course title (e.g. Organic Chemistry)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              className={styles.inputSmall}
              type="number"
              min={0}
              max={10}
              step={1}
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              aria-label="Credits"
            />
            <select
              className={styles.select}
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              aria-label="Grade"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button type="submit" className={styles.addButton}>Add Course</button>
          </form>

          <ul className={styles.courseList}>
            {courses.map((c) => (
              <li key={c.id} className={styles.courseItem}>
                <span className={styles.courseTitle}>{c.title}</span>
                <span className={styles.courseMeta}>{c.credits} cr · {c.grade}</span>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => handleRemoveCourse(c.id)}
                  aria-label={`Remove ${c.title}`}
                >
                  ×
                </button>
              </li>
            ))}
            {courses.length === 0 && (
              <li className={styles.emptyState}>No courses yet — add one above.</li>
            )}
          </ul>

          <button type="button" className={styles.resetButton} onClick={handleReset}>
            Reset to Sample Data
          </button>
        </section>

        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Your Stats</h2>
          <div className={styles.statGrid}>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{overallGPA.toFixed(2)}</span>
              <span className={styles.statLabel}>Overall GPA</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{totalCredits}</span>
              <span className={styles.statLabel}>Total Credits</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{courses.length}</span>
              <span className={styles.statLabel}>Courses Logged</span>
            </div>
          </div>

          <h2 className={styles.panelTitle}>Sample Program Eligibility</h2>
          <ul className={styles.programList}>
            {SAMPLE_PROGRAMS.map((program) => {
              const eligible = overallGPA >= program.minOverallGpa;
              return (
                <li key={program.id} className={styles.programItem}>
                  <div>
                    <span className={styles.programName}>{program.name}</span>
                    <span className={styles.programInstitution}>{program.institution}</span>
                  </div>
                  <span className={eligible ? styles.badgeEligible : styles.badgeIneligible}>
                    {eligible ? 'Eligible' : `Needs ${program.minOverallGpa.toFixed(1)} GPA`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className={styles.footerCta}>
        <p>Ready to track real programs, run what-if scenarios, and build your full academic plan?</p>
        <Link href={signupHref('demo-footer')} className={styles.primaryButton}>Create Your Free Account</Link>
      </div>
    </div>
  );
}
