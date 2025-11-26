import { useState, useEffect } from 'react';
import {
  Header,
  VideoUploader,
  VideoPreview,
  Timeline,
  Sidebar,
  LoadingOverlay,
  ExportDialog,
} from './components';
import { useEditorStore } from './store/editorStore';
import { useFFmpeg } from './hooks/useFFmpeg';

function App() {
  const { project } = useEditorStore();
  const { loadFFmpeg } = useFFmpeg();
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Pre-load FFmpeg when project is loaded
  useEffect(() => {
    if (project) {
      loadFFmpeg().catch(console.error);
    }
  }, [project, loadFFmpeg]);

  return (
    <div className="h-screen flex flex-col bg-dark-400">
      <Header onExport={() => setShowExportDialog(true)} />

      {!project ? (
        <VideoUploader />
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Main editor area */}
          <div className="flex-1 flex flex-col">
            <VideoPreview />
            <Timeline />
          </div>

          {/* Sidebar */}
          <Sidebar />
        </div>
      )}

      <LoadingOverlay />
      <ExportDialog
        isOpen={showExportDialog}
        onClose={() => setShowExportDialog(false)}
      />
    </div>
  );
}

export default App;
