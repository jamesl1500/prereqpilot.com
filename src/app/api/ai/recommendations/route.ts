/**
 * AI Program Recommendations API Route
 * Suggests best-fit programs for a student grounded in their real GPA and courses.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { getProgramRecommendations } from '@/services/ai-advisor-service';
import { loadStudentRecord, relationName } from '@/services/student-record';
import { rateLimitResponse } from '@/lib/ai/rate-limit';
import { logApiError } from '@/lib/error_logs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [record, programsResult] = await Promise.all([
      loadStudentRecord(supabase, user.id),
      supabase
        .from('program_requirements')
        .select('id, name, min_overall_gpa, min_prereq_gpa, institution:institutions(name)')
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .limit(15),
    ]);

    const programs = (programsResult.data || []).map((p) => ({
      id: p.id,
      name: p.name,
      institution: relationName(p.institution),
      minOverallGpa: p.min_overall_gpa,
      minPrereqGpa: p.min_prereq_gpa,
    }));

    // Nothing to rank: answer without spending an AI request.
    if (programs.length === 0 || record.courses.length === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    const limited = rateLimitResponse('recommendations', user.id);
    if (limited) return limited;

    const result = await getProgramRecommendations(
      { overallGPA: record.overallGPA, totalCourses: record.courses.length, courses: record.courses },
      programs
    );

    if (!result.success) {
      await logApiError({ request, error: result.error, functionName: 'GET', userId: user.id });
      return NextResponse.json({ error: result.error }, { status: result.status ?? 502 });
    }

    return NextResponse.json({ recommendations: result.recommendations });
  } catch (error) {
    await logApiError({ request, error, functionName: 'GET' });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
