'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGuestCourses } from '@/lib/useGuestCourses';
import { ownCourses, readSignupSource, trackEvent } from '@/lib/funnel';
import { gradePoints } from '@/lib/gpa';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/shared/Toast';
import styles from '@/styles/modules/pages/dashboard.module.scss';

/** Offers to keep the courses a visitor entered before they had an account. */
export default function GuestImportBanner({ userId, existingTitles }: { userId: string; existingTitles: string[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [saved, save] = useGuestCourses();
  const [importing, setImporting] = useState(false);

  const have = new Set(existingTitles.map((title) => title.trim().toLowerCase()));
  const pending = ownCourses(saved).filter((course) => !have.has(course.title.trim().toLowerCase()));

  if (pending.length === 0) return null;

  async function importCourses() {
    setImporting(true);
    const { error } = await createClient()
      .from('taken_courses')
      .insert(
        pending.map((course) => ({
          user_id: userId,
          course_title: course.title.trim(),
          credits: course.credits,
          grade: course.grade,
          grade_value: gradePoints(course.grade),
        }))
      );

    if (error) {
      showToast('Could not import your courses. Please try again.', 'error');
      setImporting(false);
      return;
    }

    trackEvent('guest_import', { courses: pending.length, source: readSignupSource() ?? 'direct' });
    save([]);
    showToast(`Imported ${pending.length} course${pending.length === 1 ? '' : 's'}`, 'success');
    router.refresh();
  }

  return (
    <aside className={styles.importBanner}>
      <p>
        <strong>
          {pending.length} course{pending.length === 1 ? '' : 's'}
        </strong>{' '}
        from the free tools {pending.length === 1 ? 'is' : 'are'} saved in this browser. Add {pending.length === 1 ? 'it' : 'them'} to
        your account?
      </p>
      <div>
        <button type="button" className={styles.primaryAction} onClick={importCourses} disabled={importing}>
          {importing ? 'Importing…' : 'Import courses'}
        </button>
        <button type="button" className={styles.secondaryAction} onClick={() => save([])} disabled={importing}>
          Discard
        </button>
      </div>
    </aside>
  );
}
