/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/ai/roadmap/route';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { generateRoadmap } from '@/services/ai-advisor-service';
import { loadStudentRecord } from '@/services/student-record';
import { resetRateLimits } from '@/lib/ai/rate-limit';

jest.mock('@/lib/supabase/server', () => ({ createRouteHandlerClient: jest.fn() }));
jest.mock('@/lib/error_logs', () => ({ logApiError: jest.fn() }));
jest.mock('@/services/ai-advisor-service', () => ({
  SEASONS: ['Spring', 'Summer', 'Fall', 'Winter'],
  generateRoadmap: jest.fn(),
}));
jest.mock('@/services/student-record', () => ({ loadStudentRecord: jest.fn() }));

const body = {
  programId: '00000000-0000-4000-8000-000000000030',
  startSeason: 'Fall',
  startYear: 2027,
  maxCreditsPerTerm: 12,
  includeSummer: false,
};

const request = (payload: unknown) =>
  new NextRequest('http://localhost/api/ai/roadmap', { method: 'POST', body: JSON.stringify(payload) });

function signedIn(program: unknown, user: unknown = { id: 'user-1' }) {
  const query = { select: () => query, eq: () => query, or: () => query, single: async () => ({ data: program }) };
  (createRouteHandlerClient as jest.Mock).mockReturnValue({
    auth: { getUser: async () => ({ data: { user } }) },
    from: () => query,
  });
}

const program = {
  id: body.programId,
  name: 'BSN',
  program_required_courses: [
    { course_title: 'Statistics', course_code: null, credits: 3, min_grade: null },
    { course_title: 'Microbiology', course_code: null, credits: 4, min_grade: 'C' },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  resetRateLimits();
  (loadStudentRecord as jest.Mock).mockResolvedValue({ courses: [{ title: 'Statistics', credits: 3, gradeValue: 4 }] });
});

describe('POST /api/ai/roadmap', () => {
  it('requires a signed-in user', async () => {
    signedIn(program, null);
    expect((await POST(request(body))).status).toBe(401);
  });

  it('validates the request', async () => {
    signedIn(program);
    expect((await POST(request({ ...body, maxCreditsPerTerm: 99 }))).status).toBe(400);
    expect(generateRoadmap).not.toHaveBeenCalled();
  });

  it('returns 404 for a program the student cannot see', async () => {
    signedIn(null);
    expect((await POST(request(body))).status).toBe(404);
  });

  it('schedules only the courses still missing', async () => {
    signedIn(program);
    (generateRoadmap as jest.Mock).mockResolvedValue({ success: true, roadmap: { summary: 'ok', terms: [], cautions: [] } });

    const response = await POST(request(body));

    expect(response.status).toBe(200);
    expect((generateRoadmap as jest.Mock).mock.calls[0][0].missingCourses).toEqual([
      { title: 'Microbiology', code: null, credits: 4, minGrade: 'C' },
    ]);
  });

  it('passes through AI failures with their status', async () => {
    signedIn(program);
    (generateRoadmap as jest.Mock).mockResolvedValue({ success: false, error: 'Busy', status: 429 });
    expect((await POST(request(body))).status).toBe(429);
  });
});
