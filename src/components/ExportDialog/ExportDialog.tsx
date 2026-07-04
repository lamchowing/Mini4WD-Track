import type { Course } from '../../models/Course';
import { downloadFile, filenameFor } from '../../services/downloadService';
import '../Dialog/Dialog.css';

interface ExportDialogProps {
  readonly open: boolean;
  readonly course: Course;
  readonly onClose: () => void;
}
export function ExportDialog({ open, course, onClose }: ExportDialogProps) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="modal export-modal" onMouseDown={(event) => event.stopPropagation()}>
        <header className="dialog-head">
          <div>
            <span className="eyebrow">PORTABLE COURSE DATA</span>
            <h2>Export course</h2>
          </div>
          <button className="dialog-close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="export-summary">
          <span className="brand-mark">4</span>
          <div>
            <h3>{course.name}</h3>
            <p>
              {course.pieces.length} track parts · Five lanes · Version {course.version}
            </p>
          </div>
        </div>
        <div className="dialog-actions">
          <button
            className="primary"
            onClick={() =>
              downloadFile(
                JSON.stringify(course, null, 2),
                filenameFor(course.name, 'json'),
                'application/json',
              )
            }
          >
            Download JSON
          </button>
        </div>
      </section>
    </div>
  );
}
