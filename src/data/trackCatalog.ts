import { TRACK_WIDTH_MM } from '../constants/trackDimensions';
import type { TrackDefinition, TurnDirection } from '../models/TrackDefinition';

const port = (x: number, y = 0, heading = 0, elevation = 0, pitch?: number) => ({
  position: { x, y },
  heading,
  elevation,
  ...(pitch === undefined ? {} : { pitch }),
});
const straight = (
  id: string,
  name: string,
  description: string,
  length: number,
  model: string,
  options: Partial<TrackDefinition> = {},
): TrackDefinition => ({
  id,
  name,
  description,
  length,
  width: TRACK_WIDTH_MM,
  laneCount: 5,
  category: 'basic',
  kind: 'straight',
  entry: port(0, 0, 180),
  exit: port(length),
  model: { url: `/models/${model}`, yawDegrees: -90, recenter: true },
  ...options,
});
const curve = (turn: TurnDirection): TrackDefinition => ({
  id: `corner-45-${turn === 'left' ? 'l' : 'r'}`,
  name: `45° Corner — ${turn === 'left' ? 'Left' : 'Right'}`,
  description: 'Five-lane 45 degree corner',
  category: 'basic',
  kind: 'curve',
  laneCount: 5,
  length: (Math.PI * 540) / 4,
  width: TRACK_WIDTH_MM,
  radius: 540,
  angle: 45,
  turn,
  entry: port(0, 0, 180),
  exit: port(
    540 * Math.SQRT1_2,
    (turn === 'left' ? 1 : -1) * 540 * (1 - Math.SQRT1_2),
    turn === 'left' ? 45 : -45,
  ),
  model: { url: '/models/corner-45.stl', yawDegrees: -90, recenter: true },
});

export const TRACK_CATALOG: readonly TrackDefinition[] = [
  straight('straight-540', 'Straight', 'Full 540 mm straight', 540, 'straight-540.stl'),
  straight('straight-270', 'Half Straight', '270 mm straight', 270, 'straight-270.stl'),
  straight('straight-135', 'Quarter Straight', '135 mm straight', 135, 'straight-135.stl'),
  straight('wave-540', 'Wave', 'Two-cycle technical wave', 540, 'wave.stl', { kind: 'wave' }),
  curve('left'),
  curve('right'),
  straight('lane-change', 'Lane Change', 'Three-length lane changer', 1620, 'LC.stl', {
    kind: 'lane-change',
  }),
  straight('lane-change-jump', 'Jump Lane Change', 'Jump-style lane changer', 540, 'LC_JUNP.stl', {
    kind: 'lane-change',
  }),
  straight('slope-up', 'Slope — Up', 'Rises 110 mm', 540, 'SLOPE.stl', {
    kind: 'slope',
    exit: port(540, 0, 0, 110),
  }),
  straight('slope-down', 'Slope — Down', 'Drops 110 mm', 540, 'SLOPE.stl', {
    kind: 'slope',
    exit: port(540, 0, 0, -110),
    model: { url: '/models/SLOPE.stl', yawDegrees: 90, recenter: true },
  }),
  straight('bank-20-up', '20° Bank — In', '20 degree bank transition', 233, 'BANK_20.stl', {
    exit: port(232.6, 0, 0, 41, 20),
    category: 'special',
  }),
  straight('bank-20-down', '20° Bank — Out', '20 degree bank exit', 233, 'BANK_20.stl', {
    exit: port(232.6, 0, 0, 41, 20),
    category: 'special',
    model: { url: '/models/BANK_20.stl', yawDegrees: 90, pitchDegrees: -20, recenter: true },
  }),
  straight('bank-30-up', '30° Bank — In', '30 degree bank transition', 239, 'BANK_30.stl', {
    exit: port(240, 0, 0, 64, 30),
    category: 'special',
  }),
  straight('bank-30-down', '30° Bank — Out', '30 degree bank exit', 239, 'BANK_30.stl', {
    exit: port(240, 0, 0, 64, 30),
    category: 'special',
    model: { url: '/models/BANK_30.stl', yawDegrees: 90, pitchDegrees: -30, recenter: true },
  }),
  straight('dragon-back', 'Dragon Back', 'One-piece dragon back', 540, '1PDB.stl', {
    category: 'special',
  }),
  straight(
    'bounce-ab',
    'Bounce Straight — AB',
    'Bounce straight orientation AB',
    540,
    'B-Straight.stl',
    {
      category: 'special',
      model: { url: '/models/B-Straight.stl', yawDegrees: 90, recenter: true },
    },
  ),
  straight(
    'bounce-ba',
    'Bounce Straight — BA',
    'Bounce straight orientation BA',
    540,
    'B-Straight.stl',
    { category: 'special' },
  ),
  straight('bank-end-160', '160° Bank End', 'Special bank end', 232.6, '160_BE.stl', {
    category: 'special',
    exit: port(232.6, 0, 0, -41, -20),
    model: { url: '/models/160_BE.stl', yawDegrees: 90, recenter: true },
  }),
  {
    ...curve('left'),
    id: 'burning-changer-l',
    name: 'Burning Changer — Left',
    description: '180 degree elevated changer',
    category: 'special',
    angle: 180,
    length: Math.PI * 540,
    exit: port(0, 1080, 180),
    model: {
      url: '/models/Burning_Changer.stl',
      yawDegrees: -90,
      offset: [0, 174.5, 0],
      lateralScale: -1,
    },
  },
  {
    ...curve('right'),
    id: 'burning-changer-r',
    name: 'Burning Changer — Right',
    description: '180 degree elevated changer',
    category: 'special',
    angle: 180,
    length: Math.PI * 540,
    exit: port(0, -1080, -180),
    model: {
      url: '/models/Burning_Changer.stl',
      yawDegrees: -90,
      offset: [0, -905.5, 0],
      lateralScale: -1,
    },
  },
];

export const TRACK_BY_ID = new Map(TRACK_CATALOG.map((definition) => [definition.id, definition]));
