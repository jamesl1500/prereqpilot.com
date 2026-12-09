'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { Download } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useToast } from '@/components/shared/Toast';
import { createClient } from '@/lib/supabase/client';
import { downloadCsv, toCsv } from '@/lib/csv';
import {
  Application,
  STAGES,
  STAGE_LABELS,
  Stage,
  createApplication,
  daysUntil,
  describeDeadline,
  saveApplication,
} from '@/services/application-service';
import styles from '@/styles/modules/pages/applications.module.scss';

interface Props {
  user: User;
  initial: Application[];
  programs: { id: string; name: string }[];
  today: string;
}

/** Soonest deadline first; applications without one go last. */
const byDeadline = (a: Application, b: Application) =>
  (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') || a.programName.localeCompare(b.programName);

export default function ApplicationsClient({ user, initial, programs, today }: Props) {
  const { showToast } = useToast();
  const [applications, setApplications] = useState(initial);
  const [programId, setProgramId] = useState('');
  const [adding, setAdding] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  const active = applications.filter((a) => !a.archived).sort(byDeadline);
  const archived = applications.filter((a) => a.archived).sort(byDeadline);
  const available = programs.filter((p) => !active.some((a) => a.programId === p.id));
  const dueSoon = active.filter((a) => a.deadline && daysUntil(a.deadline, today) >= 0 && daysUntil(a.deadline, today) <= 30);

  /** Optimistic update that rolls back if the database refuses it. */
  async function update(application: Application, patch: Partial<Application>) {
    const next = { ...application, ...patch };
    const replace = (value: Application) => setApplications((list) => list.map((a) => (a.id === value.id ? value : a)));
    replace(next);
    try {
      await saveApplication(createClient(), next);
    } catch (error) {
      replace(application);
      showToast((error as Error).message, 'error');
    }
  }

  async function add(event: React.FormEvent) {
    event.preventDefault();
    if (!programId) return;
    // One row per program, so re-adding restores the archived one.
    const existing = applications.find((a) => a.programId === programId);
    if (existing) {
      await update(existing, { archived: false });
      setProgramId('');
      return;
    }
    setAdding(true);
    try {
      const created = await createApplication(createClient(), user.id, programId);
      setApplications((list) => [...list, created]);
      setProgramId('');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setAdding(false);
    }
  }

  function exportCsv() {
    downloadCsv(
      'applications.csv',
      toCsv(
        ['Program', 'Institution', 'Stage', 'Deadline', 'Checklist done', 'Notes'],
        active.map((a) => [
          a.programName,
          a.institution ?? '',
          STAGE_LABELS[a.stage],
          a.deadline ?? '',
          `${a.checklist.filter((i) => i.done).length}/${a.checklist.length}`,
          a.notes,
        ])
      )
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1>Applications</h1>
            <p>
              {active.length} tracked · {dueSoon.length} due in the next 30 days
            </p>
          </div>
          {active.length > 0 && (
            <button type="button" className={styles.secondary} onClick={exportCsv}>
              <Download size={16} aria-hidden="true" /> Export CSV
            </button>
          )}
        </header>

        {programs.length === 0 ? (
          <div className={styles.empty}>
            <h2>Add a program first</h2>
            <p>Applications are tracked against your programs.</p>
            <Link href="/programs" className={styles.primary}>
              Add a program
            </Link>
          </div>
        ) : (
          <form className={styles.addBar} onSubmit={add}>
            <select value={programId} onChange={(e) => setProgramId(e.target.value)} aria-label="Program to track">
              <option value="">Choose a program to track…</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button type="submit" className={styles.primary} disabled={!programId || adding}>
              Track application
            </button>
          </form>
        )}

        <div className={styles.list}>
          {active.map((application) => {
            const done = application.checklist.filter((item) => item.done).length;
            const days = application.deadline ? daysUntil(application.deadline, today) : null;
            const urgent = days !== null && days <= 14 && ['researching', 'preparing'].includes(application.stage);

            return (
              <article key={application.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2>
                      <Link href={`/programs/${application.programId}`}>{application.programName}</Link>
                    </h2>
                    {application.institution && <p>{application.institution}</p>}
                  </div>
                  <span className={urgent ? styles.badgeUrgent : styles.badge}>
                    {describeDeadline(application.deadline, today)}
                  </span>
                </div>

                <div className={styles.fields}>
                  <label>
                    Stage
                    <select value={application.stage} onChange={(e) => update(application, { stage: e.target.value as Stage })}>
                      {STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {STAGE_LABELS[stage]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Deadline
                    <input
                      type="date"
                      value={application.deadline ?? ''}
                      onChange={(e) => update(application, { deadline: e.target.value || null })}
                    />
                  </label>
                </div>

                <details className={styles.details}>
                  <summary>
                    Checklist and notes
                    <span>
                      {done}/{application.checklist.length}
                    </span>
                  </summary>
                  <ul>
                    {application.checklist.map((item, index) => (
                      <li key={item.label}>
                        <label>
                          <input
                            type="checkbox"
                            checked={item.done}
                            onChange={(e) =>
                              update(application, {
                                checklist: application.checklist.map((c, i) => (i === index ? { ...c, done: e.target.checked } : c)),
                              })
                            }
                          />
                          {item.label}
                        </label>
                      </li>
                    ))}
                  </ul>
                  <textarea
                    defaultValue={application.notes}
                    maxLength={4000}
                    rows={3}
                    placeholder="Notes: contacts, portal login hints, interview prep…"
                    aria-label={`Notes for ${application.programName}`}
                    onBlur={(e) => {
                      if (e.target.value !== application.notes) update(application, { notes: e.target.value });
                    }}
                  />
                  <button type="button" className={styles.link} onClick={() => update(application, { archived: true })}>
                    Archive
                  </button>
                </details>
                <progress value={done} max={application.checklist.length || 1} aria-label="Checklist progress" />
              </article>
            );
          })}
        </div>

        {archived.length > 0 && (
          <div className={styles.archived}>
            <button type="button" className={styles.link} onClick={() => setShowArchived(!showArchived)}>
              {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
            </button>
            {showArchived && (
              <ul>
                {archived.map((application) => (
                  <li key={application.id}>
                    {application.programName}
                    <button type="button" className={styles.link} onClick={() => update(application, { archived: false })}>
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
