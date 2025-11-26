import React from 'react';
import { Film, Download, RotateCcw } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';

interface HeaderProps {
  onExport: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onExport }) => {
  const { project, resetProject, isLoading } = useEditorStore();

  return (
    <header className="h-14 bg-dark-300 border-b border-dark-100 flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-primary-500">
          <Film size={24} />
          <span className="font-bold text-lg text-white">Ad Video Editor</span>
        </div>
        {project && (
          <span className="text-sm text-gray-400 ml-4">
            {project.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {project && (
          <>
            <button
              onClick={resetProject}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-dark-100 rounded-lg transition-colors"
              disabled={isLoading}
            >
              <RotateCcw size={16} />
              新規プロジェクト
            </button>
            <button
              onClick={onExport}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={16} />
              エクスポート
            </button>
          </>
        )}
      </div>
    </header>
  );
};
