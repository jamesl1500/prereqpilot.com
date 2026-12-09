'use client';

import { useState } from 'react';
import { requiredGpa } from '@/lib/gpa';
import styles from '@/styles/modules/components/tools.module.scss';

const FIELDS = [
  { key: 'current', label: 'Current GPA', max: 4.3, step: 0.01 },
  { key: 'completed', label: 'Graded credits completed', max: 400, step: 1 },
  { key: 'target', label: 'Target GPA', max: 4, step: 0.01 },
  { key: 'remaining', label: 'Credits still to take', max: 400, step: 1 },
] as const;

type Key = (typeof FIELDS)[number]['key'];

export function describeTarget(needed: number | null): string {
  if (needed === null) return 'Fill in all four fields to see the average you need.';
  if (needed > 4) return 'More than a 4.0 would be needed, so add more credits or adjust the target.';
  if (needed <= 0) return 'You will finish above your target regardless of these grades.';
  return `Average at least ${needed.toFixed(2)} across your remaining credits.`;
}

export default function TargetGpaCalculator() {
  const [values, setValues] = useState<Record<Key, string>>({ current: '', completed: '', target: '', remaining: '' });

  const complete = FIELDS.every((field) => values[field.key] !== '');
  const needed = complete
    ? requiredGpa(Number(values.current), Number(values.completed), Number(values.target), Number(values.remaining))
    : null;

  return (
    <div className={styles.calculator}>
      <div className={styles.fields}>
        {FIELDS.map((field) => (
          <label key={field.key}>
            {field.label}
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={field.max}
              step={field.step}
              value={values[field.key]}
              onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <div className={styles.stat} aria-live="polite">
        <span>GPA needed</span>
        <strong>{needed === null ? '–' : Math.max(0, needed).toFixed(2)}</strong>
        <small>{describeTarget(needed)}</small>
      </div>
    </div>
  );
}
