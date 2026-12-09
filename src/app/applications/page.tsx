import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { APPLICATION_SELECT, toApplication } from '@/services/application-service';
import { visiblePrograms } from '@/services/roadmap-service';
import ApplicationsClient from './ApplicationsClient';

export const metadata: Metadata = { title: 'Applications', robots: { index: false } };

export default async function ApplicationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [applications, programs] = await Promise.all([
    supabase.from('program_applications').select(APPLICATION_SELECT).eq('user_id', user.id),
    supabase.from('program_requirements').select('id, name').or(visiblePrograms(user.id)).order('name'),
  ]);

  return (
    <ApplicationsClient
      user={user}
      initial={(applications.data ?? []).map(toApplication)}
      programs={programs.data ?? []}
      today={new Date().toISOString()}
    />
  );
}
