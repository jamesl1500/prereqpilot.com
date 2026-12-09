import { createRouteHandlerClient } from '@/lib/supabase/server';
import { generateStructured } from '@/lib/ai/claude';
import { parseTranscriptWithAI, importTranscriptData } from '@/services/transcript-service';
import { createMockQueryBuilder, createMockRequest } from '../utils/test-utils';

jest.mock('@/lib/supabase/server');
jest.mock('@/lib/ai/claude', () => ({
  generateStructured: jest.fn(),
  toAiError: (e: any) => ({ message: e.message, status: 503 }),
}));

describe('Transcript Service', () => {
  let mockSupabase: any;
  let mockRequest: Request;

  const sampleData = {
    institution: { name: 'Test University', shortCode: 'TU' },
    courses: [
      { title: 'Course 1', credits: 3, grade: 'A', term: 'Fall 2024' },
      { title: 'Course 2', credits: 4, grade: 'B', term: 'Fall 2024' },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRequest = createMockRequest();
    mockSupabase = { from: jest.fn() };
    (createRouteHandlerClient as jest.Mock).mockReturnValue(mockSupabase);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const pdf = Buffer.from('%PDF-1.7');

  it('surfaces AI failures with their status', async () => {
    (generateStructured as jest.Mock).mockRejectedValue(new Error('AI features are not configured yet.'));

    const result = await parseTranscriptWithAI(pdf);

    expect(result).toMatchObject({ success: false, error: 'AI features are not configured yet.' });
  });

  it('sends the PDF to the model and computes grade points itself', async () => {
    (generateStructured as jest.Mock).mockResolvedValue({
      institution: { name: 'Test University', shortCode: 'TU', country: null },
      courses: [
        { title: 'Course 1', code: null, credits: 3, grade: 'A', term: 'Fall 2024' },
        { title: 'Course 2', code: null, credits: 3, grade: 'F', term: 'Fall 2024' },
        { title: 'Course 3', code: null, credits: 3, grade: 'W', term: 'Fall 2024' },
      ],
    });

    const result = await parseTranscriptWithAI(pdf);

    expect(result.data?.courses.map((c) => c.gradeValue)).toEqual([4.0, 0, undefined]);
    const request = (generateStructured as jest.Mock).mock.calls[0][1];
    expect(request.messages[0].content[0].source.data).toBe(pdf.toString('base64'));
  });

  it('rejects a document with no courses', async () => {
    (generateStructured as jest.Mock).mockResolvedValue({
      institution: { name: '', shortCode: '', country: null },
      courses: [],
    });

    await expect(parseTranscriptWithAI(pdf)).resolves.toMatchObject({ error: 'No courses found in transcript' });
  });

  it('imports transcript data with existing institution and term', async () => {
    const institutionsBuilder = createMockQueryBuilder();
    const termsBuilder = createMockQueryBuilder();
    const coursesBuilder = createMockQueryBuilder();

    institutionsBuilder.single.mockResolvedValue({ data: { id: 'inst-1' }, error: null });
    termsBuilder.single.mockResolvedValue({ data: { id: 'term-1' }, error: null });
    coursesBuilder.insert.mockResolvedValue({ error: null });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'institutions') return institutionsBuilder;
      if (table === 'terms') return termsBuilder;
      return coursesBuilder;
    });

    const result = await importTranscriptData('user-1', sampleData as any, mockRequest as any);

    expect(result.success).toBe(true);
    expect(result.result?.totalCourses).toBe(2);
  });

  it('creates institution when missing', async () => {
    const institutionsBuilder = createMockQueryBuilder();
    const termsBuilder = createMockQueryBuilder();
    const coursesBuilder = createMockQueryBuilder();

    institutionsBuilder.single
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { id: 'inst-2' }, error: null });

    termsBuilder.single
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { id: 'term-2' }, error: null });

    coursesBuilder.insert.mockResolvedValue({ error: null });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'institutions') return institutionsBuilder;
      if (table === 'terms') return termsBuilder;
      return coursesBuilder;
    });

    const result = await importTranscriptData('user-1', sampleData as any, mockRequest as any);

    expect(result.success).toBe(true);
    expect(institutionsBuilder.insert).toHaveBeenCalled();
  });

  it('skips courses already saved and keeps F grades', async () => {
    const institutionsBuilder = createMockQueryBuilder();
    const termsBuilder = createMockQueryBuilder();
    const coursesBuilder = createMockQueryBuilder();

    institutionsBuilder.single.mockResolvedValue({ data: { id: 'inst-1' }, error: null });
    termsBuilder.single.mockResolvedValue({ data: { id: 'term-1' }, error: null });
    coursesBuilder.insert.mockResolvedValue({ error: null });
    coursesBuilder.then = (resolve: any) => resolve({ data: [{ course_title: 'course 1' }], error: null });

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'institutions') return institutionsBuilder;
      if (table === 'terms') return termsBuilder;
      return coursesBuilder;
    });

    const data = {
      ...sampleData,
      courses: [sampleData.courses[0], { title: 'Course 2', credits: 4, grade: 'F', gradeValue: 0, term: 'Fall 2024' }],
    };
    const result = await importTranscriptData('user-1', data as any, mockRequest as any);

    expect(result.result).toMatchObject({ totalCourses: 1, skippedDuplicates: 1 });
    expect(coursesBuilder.insert).toHaveBeenCalledWith([expect.objectContaining({ grade_value: 0 })]);
  });
});
