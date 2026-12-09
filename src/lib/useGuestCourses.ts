'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { GUEST_COURSES_KEY, GuestCourse, parseGuestCourses } from '@/lib/funnel';

const CHANGE_EVENT = 'prereqpilot:guest-courses';
/** Used when the browser blocks storage, so the tools still work for the visit. */
let memory: string | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(GUEST_COURSES_KEY) ?? memory;
  } catch {
    return memory;
  }
}

/** Guest courses as React state, shared by the demo, calculators and import banner. */
export function useGuestCourses(): [GuestCourse[], (courses: GuestCourse[]) => void] {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const courses = useMemo(() => parseGuestCourses(raw), [raw]);

  const save = useCallback((next: GuestCourse[]) => {
    const value = JSON.stringify(next);
    try {
      window.localStorage.setItem(GUEST_COURSES_KEY, value);
      memory = null;
    } catch {
      memory = value;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return [courses, save];
}
