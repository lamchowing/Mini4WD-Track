import { lazy, Suspense, useState } from 'react';
import { AppHeader } from '../../components/AppHeader/AppHeader';
import { CourseCanvas2D } from '../../components/CourseCanvas2D/CourseCanvas2D';
import { ExportDialog } from '../../components/ExportDialog/ExportDialog';
import { SavedLayoutsDialog } from '../../components/SavedLayoutsDialog/SavedLayoutsDialog';
import { TrackInspector } from '../../components/TrackInspector/TrackInspector';
import { TrackPalette } from '../../components/TrackPalette/TrackPalette';
import { ViewToolbar, type ViewMode } from '../../components/ViewToolbar/ViewToolbar';
import { useCourseEditor } from '../../hooks/useCourseEditor';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const CourseScene3D = lazy(async () => {
  const module = await import('../../components/CourseScene3D/CourseScene3D');
  return { default: module.CourseScene3D };
});

export function EditorPage() {
  const editor = useCourseEditor();
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('course-theme', 'light');
  const [view, setView] = useState<ViewMode>('2d');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  document.documentElement.dataset.theme = theme;
  return (
    <div className="app-shell">
      <AppHeader
        name={editor.course.name}
        theme={theme}
        onNameChange={editor.rename}
        onThemeToggle={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        onOpenLibrary={() => setLibraryOpen(true)}
        onExport={() => setExportOpen(true)}
      />
      <main>
        <TrackPalette onAdd={editor.addPiece} />
        <section className="workspace">
          <ViewToolbar
            view={view}
            pieceCount={editor.course.pieces.length}
            length={editor.length}
            canUndo={editor.canUndo}
            onViewChange={setView}
            onUndo={editor.undo}
            onClear={() => {
              if (confirm('Remove every track part?')) editor.clear();
            }}
          />
          {view === '2d' ? (
            <CourseCanvas2D
              pieces={editor.course.pieces}
              geometry={editor.geometry}
              selectedIndex={editor.selectedIndex}
              onSelect={editor.setSelectedIndex}
            />
          ) : (
            <Suspense
              fallback={<div className="canvas-wrap loading-view">Loading 3D renderer…</div>}
            >
              <CourseScene3D
                pieces={editor.course.pieces}
                geometry={editor.geometry}
                selectedIndex={editor.selectedIndex}
                onSelect={editor.setSelectedIndex}
              />
            </Suspense>
          )}
          <TrackInspector
            piece={editor.selectedPiece}
            onChange={editor.updateSelected}
            onDuplicate={editor.duplicateSelected}
            onDelete={editor.deleteSelected}
            onClose={() => editor.setSelectedIndex(null)}
          />
        </section>
      </main>
      <div className="app-footer">
        <span>Layouts are saved only in this browser.</span>
        <span>
          Unofficial planning tool · STL assets sourced from the referenced public course maker
        </span>
      </div>
      <SavedLayoutsDialog
        open={libraryOpen}
        current={editor.course}
        onClose={() => setLibraryOpen(false)}
        onLoad={editor.load}
      />
      <ExportDialog open={exportOpen} course={editor.course} onClose={() => setExportOpen(false)} />
    </div>
  );
}
