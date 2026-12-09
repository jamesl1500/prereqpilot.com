import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loadStudentRecord } from '@/services/student-record';
import { PROGRAM_SELECT, toProgramOption, visiblePrograms } from '@/services/roadmap-service';
import RoadmapClient from './RoadmapClient';

export const metadata: Metadata = { title: 'Roadmap', robots: { index: false } };

export default async function RoadmapPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [record, programs] = await Promise.all([
    loadStudentRecord(supabase, user.id),
    supabase.from('program_requirements').select(PROGRAM_SELECT).or(visiblePrograms(user.id)).order('name'),
  ]);

  return (
    <RoadmapClient
      user={user}
      programs={(programs.data ?? []).map(toProgramOption)}
      courses={record.courses}
      // Computed on the server so the first render matches on both sides.
      today={new Date().toISOString()}
    />
  );
}
