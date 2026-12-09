/**
 * Transcript Parsing API Route
 * Handles PDF upload and AI-powered parsing
 */

import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { parseTranscriptWithAI, importTranscriptData } from '@/services/transcript-service';
import { generateTranscriptInsights } from '@/services/ai-advisor-service';
import { rateLimitResponse } from '@/lib/ai/rate-limit';
import { logApiError } from '@/lib/error_logs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

// Serverless hosts cap request bodies around 4.5MB.
const MAX_FILE_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request);
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'File size must be less than 4MB' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // The declared type is client-controlled, so check the file really is a PDF.
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return NextResponse.json(
        { error: 'File must be a PDF' },
        { status: 400 }
      );
    }

    const limited = rateLimitResponse('transcript', user.id);
    if (limited) return limited;

    const parseResult = await parseTranscriptWithAI(buffer);

    if (!parseResult.success || !parseResult.data) {
      await logApiError({
        request,
        error: parseResult.error || 'Failed to parse transcript',
        functionName: 'POST',
        userId: user.id,
      });
      return NextResponse.json(
        { error: parseResult.error || 'Failed to parse transcript' },
        { status: parseResult.status ?? 400 }
      );
    }

    // Import data to database
    const importResult = await importTranscriptData(user.id, parseResult.data, request);

    if (!importResult.success) {
      await logApiError({
        request,
        error: importResult.error || 'Failed to import transcript data',
        functionName: 'POST',
        userId: user.id,
        payloadReceived: importResult,
      });
      return NextResponse.json(
        { error: importResult.error || 'Failed to import transcript data' },
        { status: 400 }
      );
    }

    // Generate a short AI insight summary (best-effort; never blocks the import)
    const parsedCourses = parseResult.data.courses || [];
    const insightsResult = parsedCourses.length > 0
      ? await generateTranscriptInsights(
          parsedCourses.map((c) => ({
            title: c.title,
            credits: c.credits,
            gradeValue: c.gradeValue,
          }))
        )
      : { success: false as const };

    return NextResponse.json({
      success: true,
      result: importResult.result,
      insights: insightsResult.success ? insightsResult.insights : null,
    });

  } catch (error) {
    await logApiError({
      request,
      error,
      functionName: 'POST',
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
