import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_TRACK_COLOR } from '../constants/trackDimensions';
import type { Course } from '../models/Course';
import type { PlacedTrack } from '../models/PlacedTrack';
import { createCourse } from '../services/courseFactory';
import { courseStorageService } from '../services/courseStorageService';
import { calculateCourseGeometry, courseLength } from '../services/geometryService';

const stamp = (course: Course, change: Partial<Course>): Course => ({
  ...course,
  ...change,
  updatedAt: new Date().toISOString(),
});

export function useCourseEditor() {
  const [course, setCourse] = useState<Course>(
    () => courseStorageService.loadAutosave() ?? createCourse(),
  );
  const [history, setHistory] = useState<readonly Course[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const commit = useCallback(
    (next: Course) => {
      setHistory((items) => [...items.slice(-49), course]);
      setCourse(next);
    },
    [course],
  );

  useEffect(() => courseStorageService.saveAutosave(course), [course]);
  const addPiece = useCallback(
    (definitionId: string) => {
      const piece: PlacedTrack = {
        id: crypto.randomUUID(),
        definitionId,
        color: DEFAULT_TRACK_COLOR,
        flipped: false,
      };
      commit(stamp(course, { pieces: [...course.pieces, piece] }));
      setSelectedIndex(course.pieces.length);
    },
    [commit, course],
  );
  const updateSelected = useCallback(
    (change: Partial<PlacedTrack>) => {
      if (selectedIndex === null) return;
      const pieces = course.pieces.map((piece, index) =>
        index === selectedIndex ? { ...piece, ...change } : piece,
      );
      commit(stamp(course, { pieces }));
    },
    [commit, course, selectedIndex],
  );
  const deleteSelected = useCallback(() => {
    if (selectedIndex === null) return;
    commit(stamp(course, { pieces: course.pieces.filter((_, index) => index !== selectedIndex) }));
    setSelectedIndex(null);
  }, [commit, course, selectedIndex]);
  const duplicateSelected = useCallback(() => {
    if (selectedIndex === null) return;
    const source = course.pieces[selectedIndex];
    const copy = { ...source, id: crypto.randomUUID() };
    const pieces = [...course.pieces];
    pieces.splice(selectedIndex + 1, 0, copy);
    commit(stamp(course, { pieces }));
    setSelectedIndex(selectedIndex + 1);
  }, [commit, course, selectedIndex]);
  const undo = useCallback(() => {
    const previous = history.at(-1);
    if (!previous) return;
    setCourse(previous);
    setHistory((items) => items.slice(0, -1));
    setSelectedIndex(null);
  }, [history]);
  const clear = useCallback(() => {
    commit(stamp(course, { pieces: [] }));
    setSelectedIndex(null);
  }, [commit, course]);
  const load = useCallback(
    (next: Course) => {
      commit(next);
      setSelectedIndex(null);
    },
    [commit],
  );

  return {
    course,
    selectedIndex,
    selectedPiece: selectedIndex === null ? null : (course.pieces[selectedIndex] ?? null),
    geometry: useMemo(() => calculateCourseGeometry(course.pieces), [course.pieces]),
    length: useMemo(() => courseLength(course.pieces), [course.pieces]),
    canUndo: history.length > 0,
    setSelectedIndex,
    addPiece,
    updateSelected,
    deleteSelected,
    duplicateSelected,
    undo,
    clear,
    load,
    rename: (name: string) => setCourse((value) => stamp(value, { name })),
  };
}

export type CourseEditor = ReturnType<typeof useCourseEditor>;
