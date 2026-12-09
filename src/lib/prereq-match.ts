/**
 * Decides whether a completed course satisfies a program requirement.
 *
 * Titles must name the same thing, and sequence numbers must agree: "Biology I"
 * does not satisfy "Biology II".
 */
import { gradePoints } from '@/lib/gpa';

export interface RequirementLike {
  course_title: string;
  course_code?: string | null;
  min_grade?: string | null;
}

export interface CompletedLike {
  course_title: string;
  grade_value?: number | null;
}

const ROMAN: Record<string, string> = { i: '1', ii: '2', iii: '3', iv: '4', v: '5' };
const FILLER = new Set(['the', 'of', 'and', 'to', 'for', 'a', 'an', 'in', 'with', 'lab', 'laboratory', 'lecture', 'intro', 'introduction', 'introductory', 'principles', 'general', 'fundamentals']);
const ALIASES: Record<string, string> = {
  chem: 'chemistry',
  bio: 'biology',
  biol: 'biology',
  phys: 'physics',
  stats: 'statistics',
  orgo: 'organic',
  calc: 'calculus',
  psych: 'psychology',
};
/** Words that turn a course into a different subject than the plain title. */
const QUALIFIERS = ['organic', 'biochemistry', 'physical', 'analytical', 'advanced'];

function tokenize(title: string) {
  const words: string[] = [];
  const numbers: string[] = [];

  for (const raw of title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ')) {
    if (!raw) continue;
    const token = ROMAN[raw] ?? ALIASES[raw] ?? raw;
    if (/^\d$/.test(token)) numbers.push(token);
    else words.push(token);
  }

  const meaningful = words.filter((word) => !FILLER.has(word));
  // "General Lab" style titles would otherwise reduce to nothing.
  return { words: new Set(meaningful.length ? meaningful : words), numbers };
}

export function titlesMatch(required: string, taken: string): boolean {
  const a = tokenize(required);
  const b = tokenize(taken);
  if (a.words.size === 0 || b.words.size === 0) return false;

  if (a.numbers.length && b.numbers.length && a.numbers.join() !== b.numbers.join()) return false;
  // A later course in a sequence can't be assumed from an unnumbered title.
  if (a.numbers.length && !b.numbers.length && a.numbers[0] !== '1') return false;

  // Every word of the requirement must appear in the course taken.
  if (![...a.words].every((word) => b.words.has(word))) return false;
  return ![...b.words].some((word) => !a.words.has(word) && QUALIFIERS.includes(word));
}

export function findSatisfyingCourse<T extends CompletedLike>(
  requirement: RequirementLike,
  completed: T[]
): T | null {
  const minimum = gradePoints(requirement.min_grade);

  return (
    completed.find((course) => {
      const matches =
        titlesMatch(requirement.course_title, course.course_title) ||
        (!!requirement.course_code &&
          course.course_title.toLowerCase().includes(requirement.course_code.toLowerCase()));
      if (!matches) return false;
      // Unknown grade (in progress, pass/fail): count the course, don't guess.
      if (minimum === null || course.grade_value === null || course.grade_value === undefined) return true;
      return Number(course.grade_value) >= minimum;
    }) ?? null
  );
}

/**
 * Splits requirements into met and missing. Each course counts once, so one
 * "Biology" course can't satisfy two separate requirements.
 */
export function evaluateRequirements<R extends RequirementLike, T extends CompletedLike>(
  requirements: R[],
  completed: T[]
): { met: { requirement: R; course: T }[]; missing: R[] } {
  const unused = [...completed];
  const met: { requirement: R; course: T }[] = [];
  const missing: R[] = [];

  for (const requirement of requirements) {
    const course = findSatisfyingCourse(requirement, unused);
    if (!course) {
      missing.push(requirement);
      continue;
    }
    unused.splice(unused.indexOf(course), 1);
    met.push({ requirement, course });
  }

  return { met, missing };
}
