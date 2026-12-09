import { generateStructured, generateText } from '@/lib/ai/claude';
import {
  buildAdvisorSystemPrompt,
  generateTranscriptInsights,
  getProgramRecommendations,
  getScenarioSuggestion,
} from '@/services/ai-advisor-service';

jest.mock('@/lib/ai/claude', () => ({
  generateText: jest.fn(),
  generateStructured: jest.fn(),
  streamText: jest.fn(),
  toAiError: (e: any) => ({ message: e.message, status: 502 }),
}));

const programs = [
  { id: 'p1', name: 'Nursing', institution: 'State', minOverallGpa: 3, minPrereqGpa: null },
];

describe('AI advisor service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('grounds the system prompt in the student record', () => {
    const prompt = buildAdvisorSystemPrompt({
      overallGPA: 3.456,
      prereqGPA: null,
      totalCourses: 1,
      totalCredits: 4,
      courses: [{ title: 'Genetics', credits: 4, gradeValue: 0 }],
      programs: [{ ...programs[0], requiredCourses: ['Anatomy'] }],
    });
    expect(prompt).toContain('Overall GPA: 3.46');
    expect(prompt).toContain('Genetics (4 cr, grade points 0)');
    expect(prompt).toContain('Required courses: Anatomy');
  });

  it('does not call the model with no courses to analyze', async () => {
    await expect(generateTranscriptInsights([])).resolves.toMatchObject({ success: false });
    expect(generateText).not.toHaveBeenCalled();
  });

  it('returns insights', async () => {
    (generateText as jest.Mock).mockResolvedValue('• Strong');
    await expect(generateTranscriptInsights([{ title: 'A', credits: 3 }])).resolves.toEqual({
      success: true,
      insights: '• Strong',
    });
  });

  it('drops program ids the model invented and names programs from our data', async () => {
    (generateStructured as jest.Mock).mockResolvedValue({
      recommendations: [
        { programId: 'p1', fit: 'eligible', reason: 'r' },
        { programId: 'made-up', fit: 'reach', reason: 'r' },
      ],
    });
    const result = await getProgramRecommendations({ overallGPA: 3.2, totalCourses: 0, courses: [] }, programs);
    expect(result).toEqual({
      success: true,
      recommendations: [{ programId: 'p1', programName: 'Nursing', fit: 'eligible', reason: 'r' }],
    });
  });

  it('surfaces AI failures with a status', async () => {
    (generateText as jest.Mock).mockRejectedValue(new Error('busy'));
    await expect(
      getScenarioSuggestion({ overallGPA: null, courses: [] }, { name: 'X', minOverallGpa: 3, minPrereqGpa: null })
    ).resolves.toEqual({ success: false, error: 'busy', status: 502 });
  });
});
