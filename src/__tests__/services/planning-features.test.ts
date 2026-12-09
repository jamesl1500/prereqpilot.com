import { evaluateRequirements } from '@/lib/prereq-match';
import { toCsv } from '@/lib/csv';
import { ownCourses, parseGuestCourses, signupHref } from '@/lib/funnel';
import { daysUntil, describeDeadline, saveApplication, toApplication, DEFAULT_CHECKLIST } from '@/services/application-service';
import { saveRoadmapAsPlan, toProgramOption } from '@/services/roadmap-service';

/** Minimal chainable Supabase stand-in that records what was written. */
function fakeSupabase(results: Record<string, { data?: unknown; error?: { message: string } | null }[]>) {
  const calls: { table: string; op: string; payload?: unknown }[] = [];
  const from = (table: string) => {
    let op = 'select';
    const chain: Record<string, unknown> = {};
    const settle = () => Promise.resolve({ data: null, error: null, ...(results[`${table}.${op}`]?.shift() ?? {}) });
    for (const name of ['insert', 'update', 'delete']) {
      chain[name] = (payload?: unknown) => {
        op = name;
        calls.push({ table, op, payload });
        return chain;
      };
    }
    chain.select = () => chain;
    chain.eq = () => chain;
    chain.single = settle;
    chain.then = (resolve: (value: unknown) => unknown) => settle().then(resolve);
    return chain;
  };
  return { client: { from } as never, calls };
}

describe('evaluateRequirements', () => {
  it('counts each course only once', () => {
    const { met, missing } = evaluateRequirements(
      [{ course_title: 'Biology' }, { course_title: 'General Biology' }],
      [{ course_title: 'Biology', grade_value: 4 }]
    );
    expect(met).toHaveLength(1);
    expect(missing).toHaveLength(1);
  });
});

describe('application tracker', () => {
  it('fills defaults for a row with no tracker data', () => {
    const application = toApplication({
      id: 'a',
      program_id: 'p',
      notes: null,
      application_data: null,
      program: [{ name: 'DPT', institution: { name: 'State' } }],
    });
    expect(application).toMatchObject({ programName: 'DPT', institution: 'State', stage: 'researching', deadline: null });
    expect(application.checklist).toHaveLength(DEFAULT_CHECKLIST.length);
  });

  it('describes deadlines', () => {
    expect(daysUntil('2027-01-02', '2027-01-01T23:00:00Z')).toBe(1);
    expect(describeDeadline('2027-01-01', '2027-01-01')).toBe('Due today');
    expect(describeDeadline('2026-12-31', '2027-01-01')).toBe('Deadline passed');
    expect(describeDeadline(null, '2027-01-01')).toBe('No deadline set');
  });

  it('reports an update that row-level security filtered out', async () => {
    const { client } = fakeSupabase({ 'program_applications.update': [{ data: [] }] });
    const application = toApplication({ id: 'a', program_id: 'p', notes: '', application_data: {} });
    await expect(saveApplication(client, application)).rejects.toThrow('can no longer be edited');
  });
});

describe('roadmap', () => {
  const roadmap = {
    summary: 'One term.',
    cautions: [],
    terms: [{ season: 'Fall' as const, year: 2027, courses: [{ title: 'Microbiology', code: null, credits: 4, reason: 'Next' }] }],
  };

  it('keeps only required courses, in order', () => {
    const option = toProgramOption({
      id: 'p',
      name: 'BSN',
      program_required_courses: [
        { course_title: 'B', course_code: null, credits: 3, min_grade: null, display_order: 2 },
        { course_title: 'Optional', course_code: null, credits: 3, min_grade: null, is_required: false },
        { course_title: 'A', course_code: null, credits: 3, min_grade: null, display_order: 1 },
      ],
    });
    expect(option.courses.map((c) => c.course_title)).toEqual(['A', 'B']);
  });

  it('saves the plan, term and courses', async () => {
    const { client, calls } = fakeSupabase({
      'academic_plans.insert': [{ data: { id: 'plan-1' } }],
      'plan_terms.insert': [{ data: { id: 'term-1' } }],
    });
    await expect(saveRoadmapAsPlan(client, 'user', { id: 'p', name: 'BSN' }, roadmap)).resolves.toBe('plan-1');
    expect(calls.map((c) => c.table)).toEqual(['academic_plans', 'plan_terms', 'planned_courses']);
  });

  it('removes the plan if a later step fails', async () => {
    const { client, calls } = fakeSupabase({
      'academic_plans.insert': [{ data: { id: 'plan-1' } }],
      'plan_terms.insert': [{ error: { message: 'nope' } }],
    });
    await expect(saveRoadmapAsPlan(client, 'user', { id: 'p', name: 'BSN' }, roadmap)).rejects.toThrow('nope');
    expect(calls.at(-1)).toMatchObject({ table: 'academic_plans', op: 'delete' });
  });
});

describe('export and funnel helpers', () => {
  it('escapes cells and neutralises spreadsheet formulas', () => {
    expect(toCsv(['a'], [['=SUM(A1)'], ['x,"y"'], [-1]])).toBe('a\r\n\'=SUM(A1)\r\n"x,""y"""\r\n-1');
  });

  it('imports only the visitor’s own courses', () => {
    const parsed = parseGuestCourses(
      JSON.stringify([
        { id: 'seed-1', title: 'Sample', credits: 3, grade: 'A' },
        { id: 'guest-1', title: 'Mine', credits: 3, grade: 'A' },
        { id: 'guest-2', title: '  ', credits: 3, grade: 'A' },
        { nonsense: true },
      ])
    );
    expect(ownCourses(parsed).map((c) => c.title)).toEqual(['Mine']);
    expect(parseGuestCourses('not json')).toEqual([]);
    expect(signupHref('tool-gpa')).toBe('/signup?from=tool-gpa');
  });
});
