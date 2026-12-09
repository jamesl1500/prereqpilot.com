/**
 * AI Roadmap API Route
 * Schedules the prerequisites a student is still missing for one program.
 * The missing list is computed here, never taken from the client.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { SEASONS, generateRoadmap } from '@/services/ai-advisor-service';
import { loadStudentRecord } from '@/services/student-record';
import { PROGRAM_SELECT, toProgramOption, visiblePrograms } from '@/services/roadmap-service';
import { evaluateRequirements } from '@/lib/prereq-match';
import { rateLimitResponse } from '@/lib/ai/rate-limit';
import { logApiError } from '@/lib/error_logs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

const bodySchema = z.object({
  programId: z.string().uuid(),
  startSeason: z.enum(SEASONS),
  startYear: z.number().int().min(2020).max(2100),
  maxCreditsPerTerm: z.number().int().min(3).max(24),
  includeSummer: z.boolean(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Choose a program, start term and credit limit.' }, { status: 400 });
    }
    const { programId, ...options } = parsed.data;

    const [record, programResult] = await Promise.all([
      loadStudentRecord(supabase, user.id),
      supabase
        .from('program_requirements')
        .select(PROGRAM_SELECT)
        .eq('id', programId)
        .or(visiblePrograms(user.id))
        .single(),
    ]);

    if (!programResult.data) {
      return NextResponse.json({ error: 'Program not found' }, { status: 404 });
    }

    const program = toProgramOption(programResult.data);
    const { missing } = evaluateRequirements(
      program.courses,
      record.courses.map((c) => ({ course_title: c.title, grade_value: c.gradeValue }))
    );

    if (missing.length === 0) {
      return NextResponse.json({ error: 'There are no missing courses to schedule for this program.' }, { status: 400 });
    }

    const limited = rateLimitResponse('roadmap', user.id);
    if (limited) return limited;

    const result = await generateRoadmap({
      ...options,
      programName: program.name,
      institution: program.institution,
      missingCourses: missing.map((c) => ({
        title: c.course_title,
        code: c.course_code,
        credits: c.credits,
        minGrade: c.min_grade,
      })),
      completedCourses: record.courses,
    });

    if (!result.success) {
      await logApiError({ request, error: result.error, functionName: 'POST', userId: user.id });
      return NextResponse.json({ error: result.error }, { status: result.status ?? 502 });
    }

    return NextResponse.json({ roadmap: result.roadmap });
  } catch (error) {
    await logApiError({ request, error, functionName: 'POST' });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
