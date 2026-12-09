'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CalendarRange, Download, FileUp, GraduationCap, Route, Sparkles } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import OnboardingModal from '@/components/onboarding/OnboardingModal';
import ProgramMatchWidget from '@/components/shared/ProgramMatchWidget';
import GPAProjector from '@/components/shared/GPAProjector';
import AIRecommendationsCard from '@/components/shared/AIRecommendationsCard';
import GuestImportBanner from '@/components/shared/GuestImportBanner';
import { downloadCsv, toCsv } from '@/lib/csv';
import { Application, describeDeadline } from '@/services/application-service';
import styles from '@/styles/modules/pages/dashboard.module.scss';

interface DashboardStats {
  totalCourses: number;
  totalCredits: number;
  totalTerms: number;
  overallGPA: number | null;
  prereqGPA: number | null;
  scienceGPA: number | null;
}

interface OnboardingData {
  onboarding_completed: boolean;
  current_step: string | null;
  steps_completed: string[];
}

interface RequiredCourse {
  id: string;
  course_title: string;
  is_required: boolean;
  min_grade: string | null;
  credits: number;
}

interface Program {
  id: string;
  name: string;
  min_overall_gpa: number | null;
  min_prereq_gpa: number | null;
  institution: { name: string; short_code: string | null } | null;
  program_required_courses: RequiredCourse[];
}

interface TakenCourse {
  id: string;
  course_title: string;
  credits: number;
  grade_value: number | null;
}

interface DashboardClientProps {
  user: User;
  stats: DashboardStats;
  onboarding: OnboardingData | null;
  programs: Program[];
  takenCourses: TakenCourse[];
  scenarioCount: number;
  deadlines: Application[];
  today: string;
}

const NEXT_STEPS = [
  { href: '/transcript', icon: FileUp, title: 'Import a transcript', text: 'Add courses from a PDF' },
  { href: '/roadmap', icon: Route, title: 'Build your roadmap', text: 'Schedule what is missing' },
  { href: '/applications', icon: GraduationCap, title: 'Track applications', text: 'Deadlines and checklists' },
  { href: '/plans', icon: CalendarRange, title: 'Academic plans', text: 'Semester-by-semester view' },
];

export default function DashboardClient({
  user,
  stats,
  onboarding,
  programs,
  takenCourses,
  scenarioCount,
  deadlines,
  today,
}: DashboardClientProps) {
  const router = useRouter();
  const showOnboarding = !!(onboarding && !onboarding.onboarding_completed);

  const tiles = [
    { label: 'Overall GPA', value: stats.overallGPA ? Number(stats.overallGPA).toFixed(2) : '–', hint: 'All graded courses' },
    { label: 'Science GPA', value: stats.scienceGPA === null ? '–' : stats.scienceGPA.toFixed(2), hint: 'Estimated from titles' },
    { label: 'Credits', value: stats.totalCredits.toFixed(1), hint: `${stats.totalTerms} term${stats.totalTerms === 1 ? '' : 's'}` },
    { label: 'Courses', value: String(stats.totalCourses), hint: 'On your record' },
  ];

  const exportCourses = () =>
    downloadCsv(
      'courses.csv',
      toCsv(
        ['Course', 'Credits', 'Grade points'],
        takenCourses.map((c) => [c.course_title, Number(c.credits), c.grade_value ?? ''])
      )
    );

  return (
    <div className={styles.container}>
      <div className={styles.main}>
        <header className={styles.welcome}>
          <div>
            <h1 className={styles.welcomeTitle}>
              Welcome back, {user.user_metadata?.name?.split(' ')[0] || 'Student'}
            </h1>
            <p className={styles.welcomeSubtitle}>Here is where you stand today.</p>
          </div>
          <div className={styles.headerActions}>
            {takenCourses.length > 0 && (
              <button type="button" className={styles.secondaryAction} onClick={exportCourses}>
                <Download size={16} aria-hidden="true" /> Export courses
              </button>
            )}
            <Link href="/classes" className={styles.primaryAction}>
              Manage classes
            </Link>
          </div>
        </header>

        <GuestImportBanner userId={user.id} existingTitles={takenCourses.map((c) => c.course_title)} />

        <dl className={styles.statsGrid}>
          {tiles.map((tile) => (
            <div key={tile.label} className={styles.statCard}>
              <dt className={styles.statLabel}>{tile.label}</dt>
              <dd className={styles.statValue}>{tile.value}</dd>
              <dd className={styles.statHint}>{tile.hint}</dd>
            </div>
          ))}
        </dl>

        <div className={styles.columns}>
          <div className={styles.primaryColumn}>
            <ProgramMatchWidget programs={programs} takenCourses={takenCourses} overallGPA={stats.overallGPA} />
            <AIRecommendationsCard />
            {stats.totalCourses > 0 && <GPAProjector currentCourses={takenCourses} currentGPA={stats.overallGPA} />}
          </div>

          <aside className={styles.sideColumn}>
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Next steps</h2>
              <ul className={styles.linkList}>
                {NEXT_STEPS.map(({ href, icon: Icon, title, text }) => (
                  <li key={href}>
                    <Link href={href}>
                      <span className={styles.linkIcon}>
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <span>
                        <strong>{title}</strong>
                        <small>{text}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Upcoming deadlines</h2>
              {deadlines.length === 0 ? (
                <p className={styles.panelEmpty}>
                  No deadlines yet. <Link href="/applications">Track an application</Link>.
                </p>
              ) : (
                <ul className={styles.deadlineList}>
                  {deadlines.map((item) => (
                    <li key={item.id}>
                      <strong>{item.programName}</strong>
                      <small>
                        {item.deadline} · {describeDeadline(item.deadline, today)}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>
                <Sparkles size={16} aria-hidden="true" /> What-if scenarios
              </h2>
              <p className={styles.panelEmpty}>Model a retake or a heavy term and see the GPA effect first.</p>
              <Link href="/scenarios" className={styles.secondaryAction}>
                {scenarioCount === 0 ? 'Create a scenario' : `View ${scenarioCount} scenario${scenarioCount === 1 ? '' : 's'}`}
              </Link>
            </section>
          </aside>
        </div>
      </div>

      <OnboardingModal
        isOpen={showOnboarding}
        currentStep={onboarding?.current_step || 'dashboard_intro'}
        onComplete={() => router.refresh()}
      />
    </div>
  );
}
