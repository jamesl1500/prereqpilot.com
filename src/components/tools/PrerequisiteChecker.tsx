'use client';

import { useState } from 'react';
import { PATHWAYS } from '@/content/pathways';
import { useGuestCourses } from '@/lib/useGuestCourses';
import { ownCourses, trackEvent } from '@/lib/funnel';
import { findSatisfyingCourse } from '@/lib/prereq-match';
import { gradePoints } from '@/lib/gpa';
import styles from '@/styles/modules/components/tools.module.scss';

export default function PrerequisiteChecker({ pathwaySlug }: { pathwaySlug?: string }) {
  const [slug, setSlug] = useState(pathwaySlug ?? PATHWAYS[0].slug);
  // Explicit ticks and unticks win over what the calculator courses suggest.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [saved] = useGuestCourses();

  const pathway = PATHWAYS.find((p) => p.slug === slug) ?? PATHWAYS[0];
  const completed = ownCourses(saved).map((course) => ({
    course_title: course.title,
    grade_value: gradePoints(course.grade),
  }));

  const items = pathway.courses.map((course) => ({
    ...course,
    done: overrides[course.title] ?? findSatisfyingCourse({ course_title: course.title }, completed) !== null,
  }));
  const doneCount = items.filter((item) => item.done).length;
  const remainingCredits = items.filter((item) => !item.done).reduce((sum, item) => sum + item.credits, 0);

  return (
    <div className={styles.calculator}>
      {!pathwaySlug && (
        <label className={styles.select}>
          Pathway
          <select value={slug} onChange={(e) => setSlug(e.target.value)}>
            {PATHWAYS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.degree})
              </option>
            ))}
          </select>
        </label>
      )}

      <div className={styles.progress} aria-live="polite">
        <p>
          <strong>
            {doneCount} of {items.length}
          </strong>{' '}
          typical prerequisites done · about {remainingCredits} credits left
        </p>
        <progress value={doneCount} max={items.length} aria-label="Prerequisites completed" />
      </div>

      <ul className={styles.checklist}>
        {items.map((item) => (
          <li key={item.title}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={(e) => {
                  trackEvent('tool_used', { tool: 'prerequisite-checker' });
                  setOverrides({ ...overrides, [item.title]: e.target.checked });
                }}
              />
              <span>
                {item.title}
                {item.note && <small>{item.note}</small>}
              </span>
              <em>{item.credits} cr</em>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
