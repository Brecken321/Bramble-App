import { getCourse } from '@/content';
import { useStore } from '@/store/useStore';
import type { Course } from '@/content/types';

/**
 * The course the learner is currently studying.
 *
 * Exists so that UI copy never hard-codes a language. "Write this in French"
 * would be wrong the moment a second course shipped — and it was, which is how
 * this hook came to exist.
 */
export function useCourse(): Course {
  return getCourse(useStore((s) => s.courseId));
}

/** e.g. "French", "German" — for use in instructions and labels. */
export function useLanguageName(): string {
  return useCourse().name;
}
