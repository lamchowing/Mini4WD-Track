import { describe, expect, it } from 'vitest';
import { calculateCourseGeometry, courseLength } from '../services/geometryService';
import type { PlacedTrack } from '../models/PlacedTrack';

const piece = (definitionId: string, flipped = false): PlacedTrack => ({ id: crypto.randomUUID(), definitionId, color: '#000', flipped });
describe('geometryService', () => {
  it('connects straight pieces end to end', () => {
    const result = calculateCourseGeometry([piece('straight-540'), piece('straight-270')]);
    expect(result[0].end).toEqual({ x: 540, y: 0 });
    expect(result[1].end).toEqual({ x: 810, y: 0 });
    expect(courseLength([piece('straight-540'), piece('straight-270')])).toBe(810);
  });
  it('turns subsequent pieces after a corner', () => {
    const result = calculateCourseGeometry([piece('corner-45-l'), piece('straight-540')]);
    expect(result[0].endHeading).toBe(45);
    expect(result[1].end.y).toBeGreaterThan(result[0].end.y);
  });
  it('can flip a corner direction', () => {
    const [result] = calculateCourseGeometry([piece('corner-45-l', true)]);
    expect(result.endHeading).toBe(-45);
    expect(result.end.y).toBeLessThan(0);
  });
});
