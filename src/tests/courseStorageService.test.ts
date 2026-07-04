import { beforeEach, describe, expect, it } from 'vitest';
import { createCourse } from '../services/courseFactory';
import { courseStorageService } from '../services/courseStorageService';

describe('courseStorageService', () => {
  beforeEach(() => localStorage.clear());
  it('round trips the autosave', () => {
    const course = createCourse('Test track');
    courseStorageService.saveAutosave(course);
    expect(courseStorageService.loadAutosave()).toEqual(course);
  });
  it('rejects malformed imports', () => {
    expect(() => courseStorageService.parseImport('{"name":"bad"}')).toThrow();
  });
});
