import { classifySubject, gradePoints, requiredGpa, summarizeGpa } from '@/lib/gpa';
import { findSatisfyingCourse, titlesMatch } from '@/lib/prereq-match';

describe('gpa', () => {
  it('counts an F and ignores ungraded courses', () => {
    const result = summarizeGpa([
      { credits: 3, gradeValue: 4 },
      { credits: 3, gradeValue: 0 },
      { credits: 3, gradeValue: null },
    ]);
    expect(result).toEqual({ gpa: 2, gradedCredits: 6, qualityPoints: 12 });
  });

  it('gives no grade points to pass or withdrawal marks', () => {
    expect(gradePoints('P')).toBeNull();
    expect(gradePoints('W')).toBeNull();
    expect(gradePoints('a-')).toBe(3.7);
  });

  it('computes the average needed to reach a target', () => {
    expect(requiredGpa(3.0, 60, 3.2, 30)).toBeCloseTo(3.6);
    expect(requiredGpa(3.0, 60, 3.2, 0)).toBeNull();
  });

  it('classifies science subjects', () => {
    expect(classifySubject('Biochemistry')).toBe('chemistry');
    expect(classifySubject('Biostatistics')).toBe('math');
    expect(classifySubject('Human Anatomy')).toBe('biology');
    expect(classifySubject('English Composition')).toBe('other');
  });
});

describe('prerequisite matching', () => {
  it.each([
    ['General Chemistry I', 'General Chemistry 1', true],
    ['Biology II', 'General Biology II with Lab', true],
    ['Biology II', 'Biology I', false],
    ['Biology II', 'Biology', false],
    ['Chemistry', 'Organic Chemistry', false],
    ['Statistics', 'Statistics for Health Sciences', true],
    ['Physics', 'English Literature', false],
  ])('%s vs %s -> %s', (required, taken, expected) => {
    expect(titlesMatch(required, taken)).toBe(expected);
  });

  it('enforces the minimum grade', () => {
    const requirement = { course_title: 'Anatomy', min_grade: 'C' };
    expect(findSatisfyingCourse(requirement, [{ course_title: 'Anatomy', grade_value: 1 }])).toBeNull();
    expect(findSatisfyingCourse(requirement, [{ course_title: 'Anatomy', grade_value: 2 }])).not.toBeNull();
  });
});
