/**
 * AI Scenario Suggestion API Route
 * Suggests concrete retake/course actions to reach a target program's GPA requirements.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { getScenarioSuggestion } from '@/services/ai-advisor-service';
import { loadStudentRecord } from '@/services/student-record';
import { rateLimitResponse } from '@/lib/ai/rate-limit';
import { logApiError } from '@/lib/error_logs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const programId = typeof body?.programId === 'string' ? body.programId : null;

    if (!programId) {
      return NextResponse.json({ error: 'programId is required' }, { status: 400 });
    }

    const [record, programResult] = await Promise.all([
      loadStudentRecord(supabase, user.id),
      supabase
        .from('program_requirements')
        .select('name, min_overall_gpa, min_prereq_gpa')
        .eq('id', programId)
        .single(),
    ]);

    if (!programResult.data) {
      return NextResponse.json({ error: 'Program not found' }, { status: 404 });
    }

    const limited = rateLimitResponse('scenario', user.id);
    if (limited) return limited;

    const result = await getScenarioSuggestion(
      { overallGPA: record.overallGPA, courses: record.courses },
      {
        name: programResult.data.name,
        minOverallGpa: programResult.data.min_overall_gpa,
        minPrereqGpa: programResult.data.min_prereq_gpa,
      }
    );

    if (!result.success) {
      await logApiError({ request, error: result.error, functionName: 'POST', userId: user.id });
      return NextResponse.json({ error: result.error }, { status: result.status ?? 502 });
    }

    return NextResponse.json({ suggestion: result.suggestion });
  } catch (error) {
    await logApiError({ request, error, functionName: 'POST' });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
