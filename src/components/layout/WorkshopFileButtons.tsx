import { useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  WorkshopFileError,
  downloadWorkshopFile,
  hasWork,
  parseWorkshopFile,
} from '../../lib/projectFile';
import { useFlowStore } from '../../store/useFlowStore';

/**
 * Export / Import the whole workshop as one file. The browser's autosave only
 * lives on this device, so this file is what you keep for follow-up.
 */
export function WorkshopFileButtons() {
  const inputRef = useRef<HTMLInputElement>(null);
  const notify = useFlowStore((s) => s.notify);
  const importProject = useFlowStore((s) => s.importProject);

  const onExport = () => {
    const { project, stage } = useFlowStore.getState();
    const name = downloadWorkshopFile(project, stage);
    notify(`Exported ${name}. Keep it with your workshop notes.`);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { project, stage } = parseWorkshopFile(await file.text());
      const current = useFlowStore.getState().project;
      if (
        hasWork(current) &&
        !window.confirm(
          `Import “${project.meta.name || file.name}”? It replaces the workshop open now. Export first if you want to keep it.`,
        )
      ) {
        return;
      }
      importProject(project, stage);
      notify(`Imported “${project.meta.name || 'workshop'}”. Everything is back where you left it.`);
    } catch (err) {
      notify(
        err instanceof WorkshopFileError
          ? err.message
          : 'This file could not be read. Choose the .json file you exported.',
      );
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={onExport}
        title="Download the whole workshop as a file to keep or share"
      >
        <Download size={16} /> Export
      </button>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => inputRef.current?.click()}
        title="Open a workshop file you exported earlier"
      >
        <Upload size={16} /> Import
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </>
  );
}
