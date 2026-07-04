import './AppHeader.css';

interface AppHeaderProps {
  readonly name: string;
  readonly theme: 'light' | 'dark';
  readonly onNameChange: (name: string) => void;
  readonly onThemeToggle: () => void;
  readonly onOpenLibrary: () => void;
  readonly onExport: () => void;
}

export function AppHeader({
  name,
  theme,
  onNameChange,
  onThemeToggle,
  onOpenLibrary,
  onExport,
}: AppHeaderProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">4</span>
        <span>
          <b>COURSE STUDIO</b>
          <small>MINI 4WD LAYOUT MAKER</small>
        </span>
      </div>
      <div className="title-wrap">
        <input
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          aria-label="Course name"
        />
        <span>Saved locally</span>
      </div>
      <nav className="top-actions">
        <button
          className="icon-btn"
          onClick={onThemeToggle}
          title={`Use ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          ◐
        </button>
        <button className="secondary" onClick={onOpenLibrary}>
          Saved layouts
        </button>
        <button className="primary" onClick={onExport}>
          Export
        </button>
      </nav>
    </header>
  );
}
