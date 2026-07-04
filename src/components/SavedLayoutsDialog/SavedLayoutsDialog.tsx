import { useRef, useState } from 'react';
import type { Course } from '../../models/Course';
import { courseStorageService } from '../../services/courseStorageService';
import '../Dialog/Dialog.css';

interface SavedLayoutsDialogProps {
  readonly open: boolean;
  readonly current: Course;
  readonly onClose: () => void;
  readonly onLoad: (course: Course) => void;
}
export function SavedLayoutsDialog({ open, current, onClose, onLoad }: SavedLayoutsDialogProps) {
  const [library, setLibrary] = useState(() => courseStorageService.loadLibrary());
  const input = useRef<HTMLInputElement>(null);
  if (!open) return null;
  const refresh = () => setLibrary(courseStorageService.loadLibrary());
  const save = () => {
    courseStorageService.saveToLibrary(current);
    refresh();
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      onLoad(courseStorageService.parseImport(await file.text()));
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Import failed.');
    }
  };
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <header className="dialog-head">
          <div>
            <span className="eyebrow">YOUR LIBRARY</span>
            <h2>Saved layouts</h2>
          </div>
          <button className="dialog-close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="saved-list">
          {library.length ? (
            library.map((course) => (
              <article className="saved-card" key={course.id}>
                <div className="saved-thumb">
                  {course.pieces.length}
                  <small>parts</small>
                </div>
                <div>
                  <b>{course.name}</b>
                  <small>
                    {new Date(course.updatedAt).toLocaleDateString()} · {course.pieces.length} parts
                  </small>
                </div>
                <button
                  onClick={() => {
                    onLoad(course);
                    onClose();
                  }}
                >
                  Open
                </button>
                <button
                  className="delete-saved"
                  onClick={() => {
                    courseStorageService.deleteFromLibrary(course.id);
                    refresh();
                  }}
                >
                  ×
                </button>
              </article>
            ))
          ) : (
            <div className="no-saved">
              <span>◇</span>
              <b>No saved layouts yet</b>
              <p>Save the current course to keep a named copy.</p>
            </div>
          )}
        </div>
        <div className="dialog-actions">
          <input
            ref={input}
            hidden
            type="file"
            accept="application/json"
            onChange={(event) => void importFile(event.target.files?.[0])}
          />
          <button className="secondary" onClick={() => input.current?.click()}>
            Import JSON
          </button>
          <button className="primary" onClick={save}>
            Save current layout
          </button>
        </div>
      </section>
    </div>
  );
}
