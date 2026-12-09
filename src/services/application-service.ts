/**
 * The personal application tracker, stored on `program_applications`.
 *
 * `status` always stays "draft": that is the only state row-level security lets
 * a student update. Tracker fields live in `application_data`.
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export const STAGES = ['researching', 'preparing', 'applied', 'interview', 'accepted', 'waitlisted', 'declined'] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  researching: 'Researching',
  preparing: 'Preparing',
  applied: 'Applied',
  interview: 'Interview',
  accepted: 'Accepted',
  waitlisted: 'Waitlisted',
  declined: 'Not accepted',
};

export interface ChecklistItem {
  label: string;
  done: boolean;
}

export const DEFAULT_CHECKLIST = [
  'Prerequisites confirmed',
  'Transcripts sent',
  'Letters of recommendation',
  'Personal statement',
  'Entrance exam scores',
  'Application fee paid',
];

export interface Application {
  id: string;
  programId: string;
  programName: string;
  institution: string | null;
  stage: Stage;
  deadline: string | null;
  checklist: ChecklistItem[];
  archived: boolean;
  notes: string;
}

export const APPLICATION_SELECT =
  'id, program_id, notes, application_data, program:program_requirements(name, institution:institutions(name))';

const first = <T,>(value: unknown): T | null => ((Array.isArray(value) ? value[0] : value) as T) ?? null;

export function toApplication(row: {
  id: string;
  program_id: string;
  notes: string | null;
  application_data: unknown;
  program?: unknown;
}): Application {
  const data = (row.application_data ?? {}) as Partial<Pick<Application, 'stage' | 'deadline' | 'checklist' | 'archived'>>;
  const program = first<{ name?: string; institution?: unknown }>(row.program);
  return {
    id: row.id,
    programId: row.program_id,
    programName: program?.name ?? 'Program',
    institution: first<{ name?: string }>(program?.institution)?.name ?? null,
    stage: STAGES.includes(data.stage as Stage) ? (data.stage as Stage) : 'researching',
    deadline: typeof data.deadline === 'string' && data.deadline ? data.deadline : null,
    checklist: Array.isArray(data.checklist) ? data.checklist : DEFAULT_CHECKLIST.map((label) => ({ label, done: false })),
    archived: data.archived === true,
    notes: row.notes ?? '',
  };
}

const toRow = (application: Application) => ({
  notes: application.notes,
  completion_percentage: application.checklist.length
    ? Math.round((application.checklist.filter((item) => item.done).length / application.checklist.length) * 100)
    : 0,
  application_data: {
    stage: application.stage,
    deadline: application.deadline,
    checklist: application.checklist,
    archived: application.archived,
  },
  updated_at: new Date().toISOString(),
});

export async function createApplication(supabase: SupabaseClient, userId: string, programId: string): Promise<Application> {
  const { data, error } = await supabase
    .from('program_applications')
    .insert({ user_id: userId, program_id: programId, status: 'draft' })
    .select(APPLICATION_SELECT)
    .single();
  if (error || !data) throw new Error(error?.message ?? 'Could not add the application');
  return toApplication(data);
}

export async function saveApplication(supabase: SupabaseClient, application: Application): Promise<void> {
  const { data, error } = await supabase
    .from('program_applications')
    .update(toRow(application))
    .eq('id', application.id)
    .select('id');
  if (error) throw new Error(error.message);
  // RLS filters rather than errors, so an empty result means nothing was saved.
  if (!data?.length) throw new Error('This application can no longer be edited.');
}

/** Whole days from `today` (YYYY-MM-DD) to the deadline; negative once passed. */
export function daysUntil(deadline: string, today: string): number {
  return Math.round((Date.parse(deadline) - Date.parse(today.slice(0, 10))) / 86_400_000);
}

export function describeDeadline(deadline: string | null, today: string): string {
  if (!deadline) return 'No deadline set';
  const days = daysUntil(deadline, today);
  if (days < 0) return 'Deadline passed';
  if (days === 0) return 'Due today';
  return days === 1 ? 'Due tomorrow' : `Due in ${days} days`;
}
