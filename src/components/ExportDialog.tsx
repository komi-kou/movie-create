import React, { useState } from 'react';
import { X, Download, Check, AlertCircle } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { useFFmpeg } from '../hooks/useFFmpeg';
import { formatTime } from '../utils/time';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onClose }) => {
  const {
    project,
    trimRange,
    textOverlays,
    aspectRatio,
    exportSettings,
  } = useEditorStore();

  const { exportVideo } = useFFmpeg();
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleExport = async () => {
    if (!project?.videoFile) return;

    setExportStatus('exporting');
    setErrorMessage('');

    try {
      const blob = await exportVideo(
        project.videoFile,
        trimRange,
        aspectRatio,
        textOverlays,
        exportSettings.quality as 'high' | 'medium' | 'low',
        project.width,
        project.height
      );

      const url = URL.createObjectURL(blob);
      setExportUrl(url);
      setExportStatus('success');
    } catch (error) {
      console.error('Export error:', error);
      setErrorMessage(error instanceof Error ? error.message : 'エクスポートに失敗しました');
      setExportStatus('error');
    }
  };

  const handleDownload = () => {
    if (!exportUrl) return;

    const a = document.createElement('a');
    a.href = exportUrl;
    a.download = `ad_video_${Date.now()}.${exportSettings.format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleClose = () => {
    if (exportUrl) {
      URL.revokeObjectURL(exportUrl);
    }
    setExportStatus('idle');
    setExportUrl(null);
    setErrorMessage('');
    onClose();
  };

  if (!isOpen) return null;

  const trimDuration = trimRange.end - trimRange.start;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-dark-200 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-dark-100">
          <h2 className="text-lg font-semibold">動画をエクスポート</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {exportStatus === 'idle' && (
            <>
              <div className="space-y-4 mb-6">
                <h3 className="text-sm font-medium text-gray-400">エクスポート内容</h3>

                <div className="bg-dark-300 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">ファイル名</span>
                    <span>{project?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">長さ</span>
                    <span>{formatTime(trimDuration)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">アスペクト比</span>
                    <span>{aspectRatio}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">テキストオーバーレイ</span>
                    <span>{textOverlays.length}件</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">フォーマット</span>
                    <span className="uppercase">{exportSettings.format}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">画質</span>
                    <span>
                      {exportSettings.quality === 'high' ? '高画質' :
                       exportSettings.quality === 'medium' ? '中画質' : '低画質'}
                    </span>
                  </div>
                </div>

                {trimDuration > 60 && (
                  <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <AlertCircle size={16} className="text-yellow-500 mt-0.5" />
                    <p className="text-xs text-yellow-200">
                      動画が60秒を超えています。広告には15〜30秒の動画が推奨されます。
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-700 rounded-lg font-medium transition-colors"
              >
                <Download size={18} />
                エクスポート開始
              </button>
            </>
          )}

          {exportStatus === 'exporting' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400">動画をエクスポート中...</p>
              <p className="text-xs text-gray-500 mt-2">これには数分かかる場合があります</p>
            </div>
          )}

          {exportStatus === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-green-500" />
              </div>
              <p className="text-lg font-medium mb-2">エクスポート完了!</p>
              <p className="text-gray-400 text-sm mb-6">動画は正常にエクスポートされました</p>

              {exportUrl && (
                <div className="space-y-3">
                  <video
                    src={exportUrl}
                    controls
                    className="w-full max-h-48 rounded-lg bg-black"
                  />
                  <button
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors"
                  >
                    <Download size={18} />
                    ダウンロード
                  </button>
                </div>
              )}
            </div>
          )}

          {exportStatus === 'error' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={32} className="text-red-500" />
              </div>
              <p className="text-lg font-medium mb-2">エクスポート失敗</p>
              <p className="text-gray-400 text-sm mb-6">{errorMessage}</p>
              <button
                onClick={() => setExportStatus('idle')}
                className="px-6 py-2 bg-dark-100 hover:bg-dark-300 rounded-lg transition-colors"
              >
                再試行
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
