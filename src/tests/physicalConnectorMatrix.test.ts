// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BufferGeometry } from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { describe, expect, it } from 'vitest';
import { TRACK_CATALOG } from '../data/trackCatalog';
import type { PlacedTrack } from '../models/PlacedTrack';
import type { TrackDefinition } from '../models/TrackDefinition';
import { calculateCourseGeometry } from '../services/geometryService';
import { prepareTrackGeometry } from '../services/modelGeometryService';
import { extractConnectorProfile, type ConnectorFrame } from '../services/physicalConnectorService';
import { getStlLateralScale } from '../services/trackOrientationService';

const stlCache = new Map<string, BufferGeometry>();
const flippedStates = [false, true] as const;
const PROFILE_TOLERANCE_MM = 0.75;

function piece(definition: TrackDefinition, flipped: boolean): PlacedTrack {
  return { id: `${definition.id}-${flipped}`, definitionId: definition.id, color: '#000', flipped };
}

function loadModel(url: string): BufferGeometry {
  const cached = stlCache.get(url);
  if (cached) return cached;
  const bytes = readFileSync(resolve('public', url.replace(/^\//, '')));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const geometry = new STLLoader().parse(buffer);
  stlCache.set(url, geometry);
  return geometry;
}

function transformedGeometry(definition: TrackDefinition, placed: PlacedTrack): BufferGeometry {
  const geometry = prepareTrackGeometry(loadModel(definition.model.url), definition);
  geometry.scale(1, 1, getStlLateralScale(definition, placed));
  return geometry;
}

function connectorFrames(definition: TrackDefinition, placed: PlacedTrack) {
  const [placement] = calculateCourseGeometry([placed]);
  const entry: ConnectorFrame = {
    x: 0,
    z: 0,
    heading: 0,
    elevation: 0,
    width: definition.width,
  };
  const exit: ConnectorFrame = {
    x: placement.end.x,
    z: placement.end.y,
    heading: placement.endHeading,
    elevation: placement.endElevation,
    width: definition.width,
  };
  return { entry, exit };
}

describe('physical STL connector matrix', () => {
  const connectors = TRACK_CATALOG.flatMap((definition) =>
    flippedStates.map((flipped) => {
      const placed = piece(definition, flipped);
      const geometry = transformedGeometry(definition, placed);
      const frames = connectorFrames(definition, placed);
      const name = `${definition.id}[flipped=${flipped}]`;
      let entry;
      let exit;
      try {
        entry = extractConnectorProfile(geometry, frames.entry);
      } catch (error) {
        throw new Error(`${name} entry: ${error instanceof Error ? error.message : String(error)}`);
      }
      try {
        exit = extractConnectorProfile(geometry, frames.exit);
      } catch (error) {
        throw new Error(`${name} exit: ${error instanceof Error ? error.message : String(error)}`);
      }
      return {
        name,
        entry,
        exit,
      };
    }),
  );

  it('places every physical entry and exit surface on its logical port plane', () => {
    for (const connector of connectors) {
      expect(connector.entry.planeError, `${connector.name} entry plane`).toBeLessThanOrEqual(
        PROFILE_TOLERANCE_MM,
      );
      expect(connector.exit.planeError, `${connector.name} exit plane`).toBeLessThanOrEqual(
        PROFILE_TOLERANCE_MM,
      );
    }
  });

  it('connects every transformed STL exit to every transformed STL entry', () => {
    for (const outgoing of connectors) {
      for (const incoming of connectors) {
        const caseName = `${outgoing.name} -> ${incoming.name}`;
        const lateralOverlap = intervalOverlap(
          outgoing.exit.lateralMinimum,
          outgoing.exit.lateralMaximum,
          incoming.entry.lateralMinimum,
          incoming.entry.lateralMaximum,
        );
        const verticalOverlap = intervalOverlap(
          outgoing.exit.heightMinimum,
          outgoing.exit.heightMaximum,
          incoming.entry.heightMinimum,
          incoming.entry.heightMaximum,
        );

        expect(lateralOverlap, `${caseName} lateral surface overlap`).toBeGreaterThan(0);
        expect(verticalOverlap, `${caseName} vertical surface overlap`).toBeGreaterThan(0);
      }
    }
  });

  it('fully aligns Wave exits with every Burning Changer entry variant', () => {
    const waveVariants = connectors.filter((connector) => connector.name.startsWith('wave-540'));
    const burningVariants = connectors.filter((connector) =>
      connector.name.startsWith('burning-changer'),
    );

    expect(waveVariants).toHaveLength(2);
    expect(burningVariants).toHaveLength(4);

    for (const wave of waveVariants) {
      for (const burning of burningVariants) {
        const caseName = `${wave.name} -> ${burning.name}`;
        expect(burning.entry.planeError, `${caseName} plane`).toBeLessThanOrEqual(
          PROFILE_TOLERANCE_MM,
        );
        expect(burning.entry.lateralMinimum, `${caseName} left edge`).toBeCloseTo(
          wave.exit.lateralMinimum,
          1,
        );
        expect(burning.entry.lateralMaximum, `${caseName} right edge`).toBeCloseTo(
          wave.exit.lateralMaximum,
          1,
        );
        expect(burning.entry.heightMinimum, `${caseName} floor`).toBeCloseTo(
          wave.exit.heightMinimum,
          1,
        );
        expect(burning.entry.heightMaximum, `${caseName} wall`).toBeCloseTo(
          wave.exit.heightMaximum,
          1,
        );
      }
    }
  });
});

function intervalOverlap(
  firstMinimum: number,
  firstMaximum: number,
  secondMinimum: number,
  secondMaximum: number,
): number {
  return Math.min(firstMaximum, secondMaximum) - Math.max(firstMinimum, secondMinimum);
}
