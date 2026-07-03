# Mini 4WD Course Studio

An English React/TypeScript course-layout editor inspired by the public workflow
at NOIR Racing Lab's Course Layout Maker. The application code is an original
implementation; the 14 STL track models were retrieved from the referenced
site's public model directory at the user's explicit request.

## Features

- Dimension-based, sequential track placement in millimeters
- Correct five-lane 2D plans with six separately rendered physical walls
- STL-backed 3D rendering with orbit, pan, zoom, lighting, and shadows
- Complete public model catalog: straights, corners, slopes, lane changers,
  bank transitions, wave, dragon back, bounce straight, and burning changer
- Per-piece selection, color, flipping, duplication, deletion, and undo
- Browser autosave, named saved-layout library, and validated JSON import/export
- Responsive light/dark interface
- Lazy-loaded 3D bundle

## Commands

```bash
npm install
npm run dev
npm run test
npm run build
```

## Project structure

```text
src/
  components/  One component per directory
  constants/   Physical dimensions and presentation constants
  data/        Typed track definition catalog
  hooks/       Course editor and persistence hooks
  models/      One domain type per file
  pages/       Route-level compositions
  services/    Geometry, storage, factory, and download logic
  tests/       Unit tests and test environment setup
public/models/ Extracted binary STL assets and provenance notes
```

The domain layer does not depend on React. Course geometry and persistence are
therefore independently testable, while rendering concerns remain isolated in
components.

## Physical model

Standard track width is 349 mm. Each track has five lanes, with an outside wall
on either edge and four interior walls. STL coordinates are interpreted as
X = width, Y = direction of travel, and Z = height, then converted to Three.js
world coordinates without shifting the entry face away from its connection.

See [`public/models/README.md`](public/models/README.md) for the asset inventory.
