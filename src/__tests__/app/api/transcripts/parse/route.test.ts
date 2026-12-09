/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/transcripts/parse/route';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { parseTranscriptWithAI, importTranscriptData } from '@/services/transcript-service';
import { logApiError } from '@/lib/error_logs';
import { resetRateLimits } from '@/lib/ai/rate-limit';

jest.mock('@/lib/supabase/server');
jest.mock('@/services/transcript-service');
jest.mock('@/lib/error_logs');

const pdfBytes = () => new TextEncoder().encode('%PDF-1.7').buffer;

describe('Transcript Parse API', () => {
  const mockSupabase = {
    auth: {
      getUser: jest.fn(),
    },
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    resetRateLimits();
    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  it('returns 401 when unauthorized', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } });

    const request = {
      formData: async () => ({ get: () => null }),
    } as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it('returns 400 when file missing', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const request = {
      formData: async () => ({ get: () => null }),
    } as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('returns 400 for non-pdf file', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const request = {
      formData: async () => ({
        get: () => ({
          type: 'text/plain',
          size: 4,
          arrayBuffer: async () => new ArrayBuffer(4),
        }),
      }),
    } as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('rejects a file that only claims to be a PDF', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const request = {
      formData: async () => ({
        get: () => ({ type: 'application/pdf', size: 4, arrayBuffer: async () => new ArrayBuffer(4) }),
      }),
    } as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(parseTranscriptWithAI).not.toHaveBeenCalled();
  });

  it('returns 400 when AI parse fails', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    (parseTranscriptWithAI as jest.Mock).mockResolvedValue({ success: false, error: 'AI failed' });

    const request = {
      formData: async () => ({
        get: () => ({
          type: 'application/pdf',
          size: 10,
          arrayBuffer: async () => pdfBytes(),
        }),
      }),
    } as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(logApiError).toHaveBeenCalled();
  });

  it('imports transcript when parse succeeds', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    (parseTranscriptWithAI as jest.Mock).mockResolvedValue({ success: true, data: { terms: [] } });
    (importTranscriptData as jest.Mock).mockResolvedValue({ success: true, result: { inserted: 1 } });

    const request = {
      formData: async () => ({
        get: () => ({
          type: 'application/pdf',
          size: 10,
          arrayBuffer: async () => pdfBytes(),
        }),
      }),
    } as NextRequest;

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });
});
