/**
 * Requirement progress and saving a generated roadmap as an academic plan.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Roadmap } from '@/services/ai-advisor-service';

export interface RequiredCourse {
  course_title: string;
  course_code: string | null;
  credits: number;
  min_grade: string | null;
}

export interface ProgramOption {
  id: string;
  name: string;
  institution: string | null;
  courses: RequiredCourse[];
}

export const PROGRAM_SELECT =
  'id, name, institution:institutions(name), program_required_courses(course_title, course_code, credits, min_grade, is_required, display_order)';

/** Programs a student can plan against: their own plus published official ones. */
export const visiblePrograms = (userId: string) => `user_id.eq.${userId},and(is_official.eq.true,is_published.eq.true)`;

export function toProgramOption(row: {
  id: string;
  name: string;
  institution?: unknown;
  program_required_courses?: (RequiredCourse & { is_required?: boolean | null; display_order?: number | null })[] | null;
}): ProgramOption {
  const institution = Array.isArray(row.institution) ? row.institution[0] : row.institution;
  return {
    id: row.id,
    name: row.name,
    institution: (institution as { name?: string } | null | undefined)?.name ?? null,
    courses: (row.program_required_courses ?? [])
      .filter((course) => course.is_required !== false)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
      .map((course) => ({
        course_title: course.course_title,
        course_code: course.course_code,
        credits: Number(course.credits) || 0,
        min_grade: course.min_grade,
      })),
  };
}

/** Creates the plan, its terms and courses. Returns the new plan id. */
export async function saveRoadmapAsPlan(
  supabase: SupabaseClient,
  userId: string,
  program: { id: string; name: string },
  roadmap: Roadmap
): Promise<string> {
  const { data: plan, error: planError } = await supabase
    .from('academic_plans')
    .insert({ user_id: userId, program_id: program.id, name: `Roadmap: ${program.name}`.slice(0, 255), description: roadmap.summary })
    .select('id')
    .single();
  if (planError || !plan) throw new Error(planError?.message ?? 'Could not create the plan');

  try {
    for (const [index, term] of roadmap.terms.entries()) {
      const { data: row, error: termError } = await supabase
        .from('plan_terms')
        .insert({
          plan_id: plan.id,
          name: `${term.season} ${term.year}`,
          term_type: term.season,
          year: term.year,
          display_order: index,
        })
        .select('id')
        .single();
      if (termError || !row) throw new Error(termError?.message ?? 'Could not create a term');

      if (term.courses.length === 0) continue;
      const { error: courseError } = await supabase.from('planned_courses').insert(
        term.courses.map((course, order) => ({
          plan_term_id: row.id,
          course_title: course.title.slice(0, 255),
          course_code: course.code?.slice(0, 50) ?? null,
          credits: course.credits,
          notes: course.reason,
          display_order: order,
        }))
      );
      if (courseError) throw new Error(courseError.message);
    }
  } catch (error) {
    // Don't leave a half-built plan behind (terms and courses cascade).
    await supabase.from('academic_plans').delete().eq('id', plan.id);
    throw error;
  }

  return plan.id;
}
