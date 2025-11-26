import React, { useCallback } from 'react';
import { Upload, Film } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { generateId } from '../utils/time';

export const VideoUploader: React.FC = () => {
  const { setProject, setIsLoading } = useEditorStore();

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('video/')) {
      alert('動画ファイルを選択してください');
      return;
    }

    setIsLoading(true, '動画を読み込み中...');

    try {
      const videoUrl = URL.createObjectURL(file);

      // Get video metadata
      const video = document.createElement('video');
      video.src = videoUrl;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('動画の読み込みに失敗しました'));
      });

      setProject({
        id: generateId(),
        name: file.name,
        videoFile: file,
        videoUrl,
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });

      setIsLoading(false);
    } catch (error) {
      console.error('Error loading video:', error);
      setIsLoading(false);
      alert('動画の読み込みに失敗しました');
    }
  }, [setProject, setIsLoading]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="w-full max-w-2xl border-2 border-dashed border-dark-100 rounded-2xl p-12 text-center hover:border-primary-500 transition-colors cursor-pointer group"
      >
        <input
          type="file"
          accept="video/*"
          onChange={handleInputChange}
          className="hidden"
          id="video-upload"
        />
        <label htmlFor="video-upload" className="cursor-pointer block">
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 bg-dark-200 rounded-full flex items-center justify-center group-hover:bg-primary-600/20 transition-colors">
              <Upload size={32} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">
                動画をアップロード
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                ドラッグ&ドロップまたはクリックして選択
              </p>
              <p className="text-gray-500 text-xs">
                対応フォーマット: MP4, WebM, MOV
              </p>
            </div>
          </div>
        </label>

        <div className="mt-8 pt-8 border-t border-dark-100">
          <h4 className="text-sm font-medium text-white mb-4">広告用動画編集機能</h4>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="flex items-start gap-3 p-3 bg-dark-200 rounded-lg">
              <Film size={20} className="text-primary-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">トリミング</p>
                <p className="text-xs text-gray-400">必要な部分だけを切り出し</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-dark-200 rounded-lg">
              <Film size={20} className="text-primary-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">テキスト追加</p>
                <p className="text-xs text-gray-400">キャッチコピーを重ねる</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-dark-200 rounded-lg">
              <Film size={20} className="text-primary-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">アスペクト比変更</p>
                <p className="text-xs text-gray-400">各SNS向けにサイズ調整</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-dark-200 rounded-lg">
              <Film size={20} className="text-primary-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">高品質エクスポート</p>
                <p className="text-xs text-gray-400">広告用に最適化して出力</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
