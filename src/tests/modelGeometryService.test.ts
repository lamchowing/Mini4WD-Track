// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { describe, expect, it } from 'vitest';
import { TRACK_BY_ID } from '../data/trackCatalog';
import { getConnectorHeightRange, prepareTrackGeometry } from '../services/modelGeometryService';

function loadModel(filename: string) {
  const bytes = readFileSync(resolve('public/models', filename));
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  return new STLLoader().parse(buffer);
}

describe('modelGeometryService', () => {
  it('physically connects Dragon Back to the reversed 160 degree Bank End', () => {
    const dragonDefinition = TRACK_BY_ID.get('dragon-back')!;
    const bankEndDefinition = TRACK_BY_ID.get('bank-end-160')!;
    const dragon = prepareTrackGeometry(loadModel('1PDB.stl'), dragonDefinition);
    const bankEnd = prepareTrackGeometry(loadModel('160_BE.stl'), bankEndDefinition);

    const dragonExit = getConnectorHeightRange(dragon, dragonDefinition.length);
    const bankEntry = getConnectorHeightRange(bankEnd, 0);

    expect(dragonExit[0]).toBeCloseTo(0, 3);
    expect(bankEntry[0]).toBeCloseTo(0, 3);
    expect(bankEntry[0]).toBeCloseTo(dragonExit[0], 3);
    expect(bankEntry[1]).toBeCloseTo(dragonExit[1], 3);
  });

  it.each([
    ['straight-540', 'straight-540.stl'],
    ['dragon-back', '1PDB.stl'],
    ['bank-end-160', '160_BE.stl'],
    ['slope-down', 'SLOPE.stl'],
    ['bank-20-down', 'BANK_20.stl'],
    ['bank-30-down', 'BANK_30.stl'],
    ['bounce-ab', 'B-Straight.stl'],
  ])('anchors the physical entry floor for %s', (definitionId, filename) => {
    const definition = TRACK_BY_ID.get(definitionId)!;
    const geometry = prepareTrackGeometry(loadModel(filename), definition);

    expect(getConnectorHeightRange(geometry, 0)[0]).toBeCloseTo(0, 3);
  });
});
