'use client';

import { useRef } from 'react';
import { Plus, X } from 'lucide-react';
import { useGuestCourses } from '@/lib/useGuestCourses';
import { GuestCourse, ownCourses, trackEvent } from '@/lib/funnel';
import { LETTER_GRADES, SUBJECT_LABELS, Subject, classifySubject, gradePoints, summarizeGpa } from '@/lib/gpa';
import styles from '@/styles/modules/components/tools.module.scss';

const GRADE_OPTIONS = [...LETTER_GRADES, 'P', 'W'];

const blank = (id: string): GuestCourse => ({ id, title: '', credits: 3, grade: 'A' });
const BLANK_ROWS = [blank('row-1'), blank('row-2'), blank('row-3')];

/** One past the highest numbered row, so ids never collide. */
const nextRowId = (rows: GuestCourse[]) =>
  `guest-${1 + Math.max(0, ...rows.map((row) => Number(row.id.split('-')[1]) || 0))}`;

const format = (gpa: number | null) => (gpa === null ? '–' : gpa.toFixed(2));

export default function GpaCalculator({ focus }: { focus: 'overall' | 'science' }) {
  const [saved, save] = useGuestCourses();
  const tracked = useRef(false);

  // Demo sample rows are left out so the visitor only sees their own courses.
  const own = saved.filter((course) => !course.id.startsWith('seed-'));
  const rows = own.length ? own : BLANK_ROWS;
  // Untouched blank rows must not produce a GPA.
  const entered = own.length ? own : [];

  const update = (next: GuestCourse[]) => {
    if (!tracked.current) {
      tracked.current = true;
      trackEvent('tool_used', { tool: `${focus}-gpa` });
    }
    save(next);
  };

  const change = (id: string, patch: Partial<GuestCourse>) =>
    update(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const graded = entered.map((course) => ({
    subject: classifySubject(course.title),
    credits: course.credits,
    gradeValue: gradePoints(course.grade),
  }));
  const overall = summarizeGpa(graded);
  const science = summarizeGpa(graded.filter((course) => course.subject !== 'other'));
  const bySubject = (Object.keys(SUBJECT_LABELS) as Subject[])
    .map((subject) => ({ subject, ...summarizeGpa(graded.filter((c) => c.subject === subject)) }))
    .filter((entry) => entry.gradedCredits > 0);

  const stats = [
    { label: 'Overall GPA', value: format(overall.gpa), detail: `${overall.gradedCredits} graded credits` },
    { label: 'Science GPA (BCPM)', value: format(science.gpa), detail: `${science.gradedCredits} science credits` },
  ];
  if (focus === 'science') stats.reverse();

  return (
    <div className={styles.calculator}>
      <div className={styles.stats} aria-live="polite">
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.detail}</small>
          </div>
        ))}
      </div>

      <div className={styles.rows}>
        <div className={styles.rowHeader} aria-hidden="true">
          <span>Course</span>
          <span>Credits</span>
          <span>Grade</span>
          <span />
        </div>
        {rows.map((row, index) => (
          <div key={row.id} className={styles.row}>
            <div className={styles.titleCell}>
              <input
                value={row.title}
                placeholder="e.g. General Chemistry I"
                aria-label={`Course ${index + 1} title`}
                onChange={(e) => change(row.id, { title: e.target.value })}
              />
              {row.title.trim() !== '' && <span className={styles.tag}>{SUBJECT_LABELS[classifySubject(row.title)]}</span>}
            </div>
            <input
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={row.credits}
              aria-label={`Course ${index + 1} credits`}
              onChange={(e) => change(row.id, { credits: Math.min(20, Math.max(0, Number(e.target.value) || 0)) })}
            />
            <select value={row.grade} aria-label={`Course ${index + 1} grade`} onChange={(e) => change(row.id, { grade: e.target.value })}>
              {GRADE_OPTIONS.map((grade) => (
                <option key={grade}>{grade}</option>
              ))}
            </select>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={`Remove course ${index + 1}`}
              onClick={() => update(rows.filter((r) => r.id !== row.id))}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={() => update([...rows, blank(nextRowId(rows))])}>
          <Plus size={16} aria-hidden="true" /> Add course
        </button>
        {entered.length > 0 && (
          <button type="button" className={styles.textButton} onClick={() => save([])}>
            Clear all
          </button>
        )}
        <span className={styles.privacy}>
          {ownCourses(entered).length > 0 ? 'Saved in this browser only.' : 'Nothing leaves your browser.'}
        </span>
      </div>

      {bySubject.length > 0 && (
        <ul className={styles.breakdown}>
          {bySubject.map((entry) => (
            <li key={entry.subject}>
              {SUBJECT_LABELS[entry.subject]} <strong>{format(entry.gpa)}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
