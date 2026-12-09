/**
 * AI Academic Advisor API Route
 * Streams answers grounded in the student's own course and program data.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { streamAdvisorReply, type AdvisorMessage } from '@/services/ai-advisor-service';
import { loadStudentRecord, relationName } from '@/services/student-record';
import { toAiError } from '@/lib/ai/claude';
import { rateLimitResponse } from '@/lib/ai/rate-limit';
import { logApiError } from '@/lib/error_logs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_MESSAGES = 12;
const MAX_USER_LENGTH = 1000;
const MAX_ASSISTANT_LENGTH = 12000;

function sanitizeMessages(input: unknown): AdvisorMessage[] {
  if (!Array.isArray(input)) return [];
  const valid = input.slice(-MAX_MESSAGES).filter(
    (m): m is AdvisorMessage =>
      (m?.role === 'user' || m?.role === 'assistant') &&
      typeof m.content === 'string' &&
      m.content.trim().length > 0 &&
      m.content.length <= (m.role === 'user' ? MAX_USER_LENGTH : MAX_ASSISTANT_LENGTH)
  );
  const firstUser = valid.findIndex((m) => m.role === 'user');
  if (firstUser === -1 || valid[valid.length - 1].role !== 'user') return [];
  return valid.slice(firstUser).map(({ role, content }) => ({ role, content }));
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const messages = sanitizeMessages(body?.messages);

    if (messages.length === 0) {
      return NextResponse.json({ error: 'Send a question of up to 1000 characters.' }, { status: 400 });
    }

    const limited = rateLimitResponse('advisor', user.id);
    if (limited) return limited;

    const [record, auditsResult, programsResult] = await Promise.all([
      loadStudentRecord(supabase, user.id),
      supabase
        .from('audits')
        .select('prereq_gpa')
        .eq('user_id', user.id)
        .order('computed_at', { ascending: false })
        .limit(1),
      supabase
        .from('program_requirements')
        .select('name, min_overall_gpa, min_prereq_gpa, institution:institutions(name), program_required_courses(course_title, is_required)')
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .limit(15),
    ]);

    const programs = (programsResult.data || []).map((p) => ({
      name: p.name,
      institution: relationName(p.institution),
      minOverallGpa: p.min_overall_gpa,
      minPrereqGpa: p.min_prereq_gpa,
      requiredCourses: (p.program_required_courses || [])
        .filter((c: { is_required: boolean }) => c.is_required)
        .map((c: { course_title: string }) => c.course_title),
    }));

    const stream = await streamAdvisorReply(
      {
        overallGPA: record.overallGPA,
        scienceGPA: record.scienceGPA,
        prereqGPA: auditsResult.data?.[0]?.prereq_gpa ?? null,
        totalCourses: record.courses.length,
        totalCredits: record.totalCredits,
        courses: record.courses,
        programs,
      },
      messages
    );

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const aiError = toAiError(error);
    await logApiError({ request, error: aiError.cause ?? error, functionName: 'POST' });
    return NextResponse.json({ error: aiError.message }, { status: aiError.status });
  }
}
