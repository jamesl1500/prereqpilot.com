/**
 * The visitor-to-student funnel: free tool -> sign up -> keep your work.
 *
 * Guest data lives only in the visitor's browser until they import it.
 */

export interface GuestCourse {
  id: string;
  title: string;
  credits: number;
  grade: string;
}

export const GUEST_COURSES_KEY = 'prereqpilot_guest_courses';
export const SIGNUP_SOURCE_KEY = 'prereqpilot_signup_source';

export function parseGuestCourses(raw: string | null): GuestCourse[] {
  try {
    const parsed = JSON.parse(raw ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((c) => typeof c?.id === 'string' && typeof c?.title === 'string' && typeof c?.credits === 'number')
      : [];
  } catch {
    return [];
  }
}

/** Demo sample rows are not the visitor's own courses, so never import them. */
export const ownCourses = (courses: GuestCourse[]) =>
  courses.filter((c) => !c.id.startsWith('seed-') && c.title.trim() !== '');

export function signupHref(source: string): string {
  return `/signup?from=${encodeURIComponent(source)}`;
}

export function rememberSignupSource(source: string | null): void {
  if (!source) return;
  try {
    window.localStorage.setItem(SIGNUP_SOURCE_KEY, source.replace(/[^a-z0-9-]/gi, '').slice(0, 60));
  } catch {
    // Attribution is best-effort.
  }
}

export function readSignupSource(): string | null {
  try {
    return window.localStorage.getItem(SIGNUP_SOURCE_KEY);
  } catch {
    return null;
  }
}

/**
 * Records a funnel event on window.dataLayer, which Google Tag Manager and
 * similar tools read. Nothing is sent anywhere unless such a tool is installed.
 */
export function trackEvent(event: string, properties: Record<string, string | number> = {}): void {
  if (typeof window === 'undefined') return;
  const target = window as unknown as { dataLayer?: unknown[] };
  (target.dataLayer ??= []).push({ event, ...properties });
}
