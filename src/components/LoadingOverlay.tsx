import React from 'react';
import { Loader2 } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';

export const LoadingOverlay: React.FC = () => {
  const { isLoading, loadingMessage } = useEditorStore();

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-dark-200 rounded-2xl p-8 flex flex-col items-center gap-4 shadow-2xl">
        <Loader2 size={48} className="text-primary-500 animate-spin" />
        <p className="text-white font-medium">{loadingMessage || '処理中...'}</p>
      </div>
    </div>
  );
};
