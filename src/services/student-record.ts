/**
 * Loads the slice of a student's record that grounds the AI features.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { isScienceCourse, summarizeGpa } from '@/lib/gpa';

export interface StudentCourse {
  title: string;
  credits: number;
  gradeValue: number | null;
}

export interface StudentRecord {
  courses: StudentCourse[];
  overallGPA: number | null;
  scienceGPA: number | null;
  totalCredits: number;
}

export function buildStudentRecord(
  rows: { course_title: string; credits: number | string | null; grade_value: number | string | null }[]
): StudentRecord {
  const courses = rows.map((row) => ({
    title: row.course_title,
    credits: Number(row.credits) || 0,
    gradeValue: row.grade_value === null || row.grade_value === undefined ? null : Number(row.grade_value),
  }));

  return {
    courses,
    overallGPA: summarizeGpa(courses).gpa,
    scienceGPA: summarizeGpa(courses.filter((course) => isScienceCourse(course.title))).gpa,
    totalCredits: courses.reduce((sum, course) => sum + course.credits, 0),
  };
}

export async function loadStudentRecord(supabase: SupabaseClient, userId: string): Promise<StudentRecord> {
  const { data } = await supabase
    .from('taken_courses')
    .select('course_title, credits, grade_value')
    .eq('user_id', userId);

  return buildStudentRecord(data ?? []);
}

/** Supabase returns an embedded one-to-one relation as an object or a 1-item array. */
export function relationName(value: unknown): string | null {
  const row = Array.isArray(value) ? value[0] : value;
  return (row as { name?: string } | null | undefined)?.name ?? null;
}
