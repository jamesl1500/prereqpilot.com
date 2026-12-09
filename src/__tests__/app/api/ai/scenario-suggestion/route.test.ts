/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/ai/scenario-suggestion/route';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { getScenarioSuggestion } from '@/services/ai-advisor-service';
import { logApiError } from '@/lib/error_logs';
import { createMockQueryBuilder, createMockRequest } from '@/__tests__/utils/test-utils';

jest.mock('@/lib/supabase/server');
jest.mock('@/services/ai-advisor-service');
jest.mock('@/lib/error_logs');

describe('AI Scenario Suggestion API', () => {
  const mockSupabase = { auth: { getUser: jest.fn() }, from: jest.fn() } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  it('returns 401 when unauthorized', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } });

    const request = createMockRequest('http://localhost:3000/api/ai/scenario-suggestion', {
      method: 'POST',
      body: JSON.stringify({ programId: 'p1' }),
    }) as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it('returns 400 when programId is missing', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const request = createMockRequest('http://localhost:3000/api/ai/scenario-suggestion', {
      method: 'POST',
      body: JSON.stringify({}),
    }) as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('returns 404 when the program is not found', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const coursesBuilder = createMockQueryBuilder();
    coursesBuilder.eq.mockResolvedValue({ data: [] });
    const programBuilder = createMockQueryBuilder();
    programBuilder.single.mockResolvedValue({ data: null });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'taken_courses') return coursesBuilder;
      return programBuilder;
    });

    const request = createMockRequest('http://localhost:3000/api/ai/scenario-suggestion', {
      method: 'POST',
      body: JSON.stringify({ programId: 'p1' }),
    }) as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(404);
  });

  it('returns a suggestion on success', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const coursesBuilder = createMockQueryBuilder();
    coursesBuilder.eq.mockResolvedValue({ data: [] });
    const programBuilder = createMockQueryBuilder();
    programBuilder.single.mockResolvedValue({
      data: { name: 'Nursing', min_overall_gpa: 3.2, min_prereq_gpa: 3.0 },
    });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'taken_courses') return coursesBuilder;
      return programBuilder;
    });

    (getScenarioSuggestion as jest.Mock).mockResolvedValue({ success: true, suggestion: 'Retake Chemistry.' });

    const request = createMockRequest('http://localhost:3000/api/ai/scenario-suggestion', {
      method: 'POST',
      body: JSON.stringify({ programId: 'p1' }),
    }) as NextRequest;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.suggestion).toBe('Retake Chemistry.');
  });

  it('returns 502 and logs the error when generation fails', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const coursesBuilder = createMockQueryBuilder();
    coursesBuilder.eq.mockResolvedValue({ data: [] });
    const programBuilder = createMockQueryBuilder();
    programBuilder.single.mockResolvedValue({
      data: { name: 'Nursing', min_overall_gpa: 3.2, min_prereq_gpa: 3.0 },
    });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'taken_courses') return coursesBuilder;
      return programBuilder;
    });

    (getScenarioSuggestion as jest.Mock).mockResolvedValue({ success: false, error: 'AI features are not configured yet.' });

    const request = createMockRequest('http://localhost:3000/api/ai/scenario-suggestion', {
      method: 'POST',
      body: JSON.stringify({ programId: 'p1' }),
    }) as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(502);
    expect(logApiError).toHaveBeenCalled();
  });
});
