import type { Course } from '../models/Course';

const AUTOSAVE_KEY = 'mini4wd-course-autosave-v1';
const LIBRARY_KEY = 'mini4wd-course-library-v1';

function isCourse(value: unknown): value is Course {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<Course>;
  return (
    candidate.version === 1 &&
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    Array.isArray(candidate.pieces)
  );
}

export const courseStorageService = {
  loadAutosave(): Course | null {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) ?? 'null');
      return isCourse(value) ? value : null;
    } catch {
      return null;
    }
  },
  saveAutosave(course: Course): void {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(course));
  },
  loadLibrary(): Course[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? '[]');
      return Array.isArray(value) ? value.filter(isCourse) : [];
    } catch {
      return [];
    }
  },
  saveToLibrary(course: Course): void {
    const library = this.loadLibrary().filter((saved) => saved.id !== course.id);
    localStorage.setItem(LIBRARY_KEY, JSON.stringify([course, ...library]));
  },
  deleteFromLibrary(id: string): void {
    localStorage.setItem(
      LIBRARY_KEY,
      JSON.stringify(this.loadLibrary().filter((course) => course.id !== id)),
    );
  },
  parseImport(json: string): Course {
    const value: unknown = JSON.parse(json);
    if (!isCourse(value)) throw new Error('The selected file is not a valid course.');
    return value;
  },
};
