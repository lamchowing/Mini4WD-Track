import { describe, expect, it } from 'vitest';
import { calculateCourseGeometry, courseLength } from '../services/geometryService';
import type { PlacedTrack } from '../models/PlacedTrack';
import { TRACK_CATALOG } from '../data/trackCatalog';
import { LANE_COUNT, LANE_WIDTH_MM } from '../constants/trackDimensions';
import { getOffsetEdgePoints } from '../services/trackPathService';
import { getEffectiveTurnSign, getStlLateralScale } from '../services/trackOrientationService';

const piece = (definitionId: string, flipped = false): PlacedTrack => ({
  id: crypto.randomUUID(),
  definitionId,
  color: '#000',
  flipped,
});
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

  it('uses the same effective turn for geometry and STL mirroring', () => {
    const leftCorner = TRACK_CATALOG.find((definition) => definition.id === 'corner-45-l')!;
    const rightCorner = TRACK_CATALOG.find((definition) => definition.id === 'corner-45-r')!;

    expect(getEffectiveTurnSign(leftCorner, { flipped: false })).toBe(1);
    expect(getStlLateralScale(leftCorner, { flipped: false })).toBe(-1);
    expect(getEffectiveTurnSign(leftCorner, { flipped: true })).toBe(-1);
    expect(getStlLateralScale(leftCorner, { flipped: true })).toBe(1);
    expect(getEffectiveTurnSign(rightCorner, { flipped: false })).toBe(-1);
    expect(getStlLateralScale(rightCorner, { flipped: false })).toBe(1);
    expect(getEffectiveTurnSign(rightCorner, { flipped: true })).toBe(1);
    expect(getStlLateralScale(rightCorner, { flipped: true })).toBe(-1);
  });

  it('keeps the exported flipped-corner sequence connected to its lane changer', () => {
    const exportedSequence = [
      piece('straight-540'),
      piece('wave-540'),
      piece('wave-540'),
      piece('corner-45-l', true),
      piece('lane-change'),
      piece('lane-change-jump'),
    ];
    const result = calculateCourseGeometry(exportedSequence);
    const corner = result[3];
    const laneChange = result[4];

    expect(corner.endHeading).toBe(-45);
    expect(laneChange.start.x).toBeCloseTo(corner.end.x, 8);
    expect(laneChange.start.y).toBeCloseTo(corner.end.y, 8);

    for (let wall = 0; wall <= LANE_COUNT; wall += 1) {
      const offset = -corner.definition.width / 2 + wall * LANE_WIDTH_MM;
      const cornerWall = getOffsetEdgePoints(corner, offset);
      const laneChangeWall = getOffsetEdgePoints(laneChange, offset);
      expect(laneChangeWall.start.x).toBeCloseTo(cornerWall.end.x, 8);
      expect(laneChangeWall.start.y).toBeCloseTo(cornerWall.end.y, 8);
    }
  });

  it('connects every catalog piece centerline to the next piece', () => {
    const pieces = TRACK_CATALOG.flatMap((definition) => [
      piece(definition.id),
      piece('straight-135'),
    ]);
    const result = calculateCourseGeometry(pieces);

    for (let index = 1; index < result.length; index += 1) {
      expect(result[index].start.x).toBeCloseTo(result[index - 1].end.x, 8);
      expect(result[index].start.y).toBeCloseTo(result[index - 1].end.y, 8);
      expect(result[index].elevation).toBeCloseTo(result[index - 1].endElevation, 8);
    }
  });

  it('connects all six wall edges at every joint', () => {
    const pieces = TRACK_CATALOG.flatMap((definition) => [
      piece(definition.id),
      piece('straight-135'),
    ]);
    const result = calculateCourseGeometry(pieces);

    for (let index = 1; index < result.length; index += 1) {
      for (let wall = 0; wall <= LANE_COUNT; wall += 1) {
        const offset = -result[index].definition.width / 2 + wall * LANE_WIDTH_MM;
        const previous = getOffsetEdgePoints(result[index - 1], offset);
        const current = getOffsetEdgePoints(result[index], offset);
        expect(current.start.x).toBeCloseTo(previous.end.x, 8);
        expect(current.start.y).toBeCloseTo(previous.end.y, 8);
      }
    }
  });

  it('connects every pair of pieces for every flipped-state combination', () => {
    const flippedStates = [false, true] as const;

    for (const firstDefinition of TRACK_CATALOG) {
      for (const secondDefinition of TRACK_CATALOG) {
        for (const firstFlipped of flippedStates) {
          for (const secondFlipped of flippedStates) {
            const [first, second] = calculateCourseGeometry([
              piece(firstDefinition.id, firstFlipped),
              piece(secondDefinition.id, secondFlipped),
            ]);
            const caseName = [
              `${firstDefinition.id}[flipped=${firstFlipped}]`,
              `${secondDefinition.id}[flipped=${secondFlipped}]`,
            ].join(' -> ');

            expect(second.start.x, `${caseName}: center X`).toBeCloseTo(first.end.x, 8);
            expect(second.start.y, `${caseName}: center Y`).toBeCloseTo(first.end.y, 8);
            expect(second.elevation, `${caseName}: elevation`).toBeCloseTo(first.endElevation, 8);
            expect(second.heading, `${caseName}: heading`).toBeCloseTo(first.endHeading, 8);

            for (let wall = 0; wall <= LANE_COUNT; wall += 1) {
              const offset = -first.definition.width / 2 + wall * LANE_WIDTH_MM;
              const firstWall = getOffsetEdgePoints(first, offset);
              const secondWall = getOffsetEdgePoints(second, offset);

              expect(secondWall.start.x, `${caseName}: wall ${wall} X`).toBeCloseTo(
                firstWall.end.x,
                8,
              );
              expect(secondWall.start.y, `${caseName}: wall ${wall} Y`).toBeCloseTo(
                firstWall.end.y,
                8,
              );
            }
          }
        }
      }
    }
  });
});
