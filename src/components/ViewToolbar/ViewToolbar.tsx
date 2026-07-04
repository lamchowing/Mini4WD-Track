import './ViewToolbar.css';

export type ViewMode = '2d' | '3d';
interface ViewToolbarProps {
  readonly view: ViewMode;
  readonly pieceCount: number;
  readonly length: number;
  readonly canUndo: boolean;
  readonly onViewChange: (view: ViewMode) => void;
  readonly onUndo: () => void;
  readonly onClear: () => void;
}
export function ViewToolbar({
  view,
  pieceCount,
  length,
  canUndo,
  onViewChange,
  onUndo,
  onClear,
}: ViewToolbarProps) {
  return (
    <div className="canvas-toolbar">
      <div className="tool-group">
        <button onClick={onUndo} disabled={!canUndo}>
          ↶ <span>Undo</span>
        </button>
        <button onClick={onClear} disabled={!pieceCount}>
          ⌫ <span>Clear</span>
        </button>
      </div>
      <div className="view-name">
        <span className="status-dot" />
        <span>{pieceCount} parts</span>
        <i />
        <span>{(length / 1000).toFixed(2)} m</span>
      </div>
      <div className="view-switch" role="group" aria-label="View mode">
        <button className={view === '2d' ? 'active' : ''} onClick={() => onViewChange('2d')}>
          2D Plan
        </button>
        <button className={view === '3d' ? 'active' : ''} onClick={() => onViewChange('3d')}>
          3D Real
        </button>
      </div>
    </div>
  );
}
