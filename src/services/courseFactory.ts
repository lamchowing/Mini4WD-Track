import type { Course } from '../models/Course';

export function createCourse(name = 'Untitled course'): Course {
  const now = new Date().toISOString();
  return { version: 1, id: crypto.randomUUID(), name, pieces: [], createdAt: now, updatedAt: now };
}
