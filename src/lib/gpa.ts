/**
 * Pure GPA maths shared by the app and the public calculators.
 * Pass/fail, withdrawals and in-progress courses carry no grade points.
 */

export const GRADE_POINTS: Readonly<Record<string, number>> = {
  'A+': 4.0, A: 4.0, 'A-': 3.7,
  'B+': 3.3, B: 3.0, 'B-': 2.7,
  'C+': 2.3, C: 2.0, 'C-': 1.7,
  'D+': 1.3, D: 1.0, 'D-': 0.7,
  F: 0.0,
};

export const LETTER_GRADES = Object.keys(GRADE_POINTS);

export function gradePoints(grade: string | null | undefined): number | null {
  if (!grade) return null;
  const value = GRADE_POINTS[grade.trim().toUpperCase()];
  return value === undefined ? null : value;
}

export interface GradedCourse {
  credits: number;
  gradeValue: number | null;
}

export interface GpaSummary {
  gpa: number | null;
  gradedCredits: number;
  qualityPoints: number;
}

export function summarizeGpa(courses: GradedCourse[]): GpaSummary {
  let gradedCredits = 0;
  let qualityPoints = 0;

  for (const { credits, gradeValue } of courses) {
    if (gradeValue === null || !Number.isFinite(gradeValue) || !(credits > 0)) continue;
    gradedCredits += credits;
    qualityPoints += credits * gradeValue;
  }

  return {
    gpa: gradedCredits > 0 ? qualityPoints / gradedCredits : null,
    gradedCredits,
    qualityPoints,
  };
}

/**
 * Average GPA needed over `remainingCredits` to finish at `targetGpa`.
 * A result above 4.0 means the target is out of reach with those credits.
 */
export function requiredGpa(
  currentGpa: number,
  completedCredits: number,
  targetGpa: number,
  remainingCredits: number
): number | null {
  if (!(remainingCredits > 0) || completedCredits < 0) return null;
  const needed = targetGpa * (completedCredits + remainingCredits) - currentGpa * completedCredits;
  return needed / remainingCredits;
}

export type Subject = 'biology' | 'chemistry' | 'physics' | 'math' | 'other';

export const SUBJECT_LABELS: Record<Subject, string> = {
  biology: 'Biology',
  chemistry: 'Chemistry',
  physics: 'Physics',
  math: 'Math',
  other: 'Other',
};

const SUBJECT_PATTERNS: [Exclude<Subject, 'other'>, RegExp][] = [
  // Order matters: "Biochemistry" counts as chemistry, "Biostatistics" as math.
  ['math', /\b(math|calculus|statistics|biostatistics|biostat|algebra|trigonometry|precalculus|geometry)\b/i],
  ['chemistry', /\b(chemistry|biochemistry|chem|organic|biochem)\b/i],
  ['physics', /\b(physics|phys)\b/i],
  [
    'biology',
    /\b(biology|biol|bio|anatomy|physiology|microbiology|genetics|zoology|botany|immunology|neuroscience|cell|molecular)\b/i,
  ],
];

/**
 * Best-effort subject from a course title, used to estimate a science (BCPM)
 * GPA. Application services make the official classification.
 */
export function classifySubject(title: string): Subject {
  return SUBJECT_PATTERNS.find(([, pattern]) => pattern.test(title))?.[0] ?? 'other';
}

export function isScienceCourse(title: string): boolean {
  return classifySubject(title) !== 'other';
}
