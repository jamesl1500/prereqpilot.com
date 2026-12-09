/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/ai/recommendations/route';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { getProgramRecommendations } from '@/services/ai-advisor-service';
import { logApiError } from '@/lib/error_logs';
import { resetRateLimits } from '@/lib/ai/rate-limit';
import { createMockQueryBuilder, createMockRequest } from '@/__tests__/utils/test-utils';

jest.mock('@/lib/supabase/server');
jest.mock('@/services/ai-advisor-service');
jest.mock('@/lib/error_logs');

describe('AI Recommendations API', () => {
  const mockSupabase = { auth: { getUser: jest.fn() }, from: jest.fn() } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    resetRateLimits();
    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  it('returns 401 when unauthorized', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } });

    const request = createMockRequest('http://localhost:3000/api/ai/recommendations') as NextRequest;
    const response = await GET(request);

    expect(response.status).toBe(401);
  });

  it('returns recommendations on success', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const coursesBuilder = createMockQueryBuilder();
    coursesBuilder.eq.mockResolvedValue({ data: [{ course_title: 'Anatomy', credits: 4, grade_value: 4 }] });
    const programsBuilder = createMockQueryBuilder();
    programsBuilder.limit.mockResolvedValue({ data: [{ id: 'p1', name: 'Nursing' }] });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'taken_courses') return coursesBuilder;
      return programsBuilder;
    });

    (getProgramRecommendations as jest.Mock).mockResolvedValue({
      success: true,
      recommendations: [{ programId: 'p1', programName: 'Nursing', fit: 'eligible', reason: 'Great fit' }],
    });

    const request = createMockRequest('http://localhost:3000/api/ai/recommendations') as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.recommendations).toHaveLength(1);
  });

  it('returns 502 and logs the error when generation fails', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const coursesBuilder = createMockQueryBuilder();
    coursesBuilder.eq.mockResolvedValue({ data: [{ course_title: 'Anatomy', credits: 4, grade_value: 4 }] });
    const programsBuilder = createMockQueryBuilder();
    programsBuilder.limit.mockResolvedValue({ data: [{ id: 'p1', name: 'Nursing' }] });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'taken_courses') return coursesBuilder;
      return programsBuilder;
    });

    (getProgramRecommendations as jest.Mock).mockResolvedValue({ success: false, error: 'No programs available to recommend' });

    const request = createMockRequest('http://localhost:3000/api/ai/recommendations') as NextRequest;
    const response = await GET(request);

    expect(response.status).toBe(502);
    expect(logApiError).toHaveBeenCalled();
  });
});
