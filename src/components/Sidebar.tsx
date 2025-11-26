import { useState } from 'react';
import { Type, Ratio, Settings, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { ASPECT_RATIOS } from '../types';
import type { TextOverlay } from '../types';
import { formatTime } from '../utils/time';

type TabType = 'text' | 'aspect' | 'settings';

export const Sidebar: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('text');
  const {
    project,
    textOverlays,
    addTextOverlay,
    updateTextOverlay,
    removeTextOverlay,
    aspectRatio,
    setAspectRatio,
    exportSettings,
    setExportSettings,
    trimRange,
  } = useEditorStore();

  const [expandedOverlay, setExpandedOverlay] = useState<string | null>(null);

  const handleAddText = () => {
    if (!project) return;

    addTextOverlay({
      text: '新しいテキスト',
      x: project.width / 2 - 100,
      y: project.height / 2,
      fontSize: 48,
      color: '#ffffff',
      fontFamily: 'sans-serif',
      startTime: trimRange.start,
      endTime: Math.min(trimRange.start + 5, trimRange.end),
    });
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'text', label: 'テキスト', icon: <Type size={16} /> },
    { id: 'aspect', label: '比率', icon: <Ratio size={16} /> },
    { id: 'settings', label: '設定', icon: <Settings size={16} /> },
  ];

  return (
    <div className="w-80 bg-dark-300 border-l border-dark-100 flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-dark-100">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm transition-colors ${
              activeTab === tab.id
                ? 'text-primary-500 border-b-2 border-primary-500 bg-dark-200'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'text' && (
          <TextTab
            overlays={textOverlays}
            onAdd={handleAddText}
            onUpdate={updateTextOverlay}
            onRemove={removeTextOverlay}
            expandedOverlay={expandedOverlay}
            setExpandedOverlay={setExpandedOverlay}
            duration={project?.duration || 0}
          />
        )}
        {activeTab === 'aspect' && (
          <AspectTab
            aspectRatio={aspectRatio}
            onChange={setAspectRatio}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            settings={exportSettings}
            onChange={setExportSettings}
          />
        )}
      </div>
    </div>
  );
};

interface TextTabProps {
  overlays: TextOverlay[];
  onAdd: () => void;
  onUpdate: (id: string, updates: Partial<TextOverlay>) => void;
  onRemove: (id: string) => void;
  expandedOverlay: string | null;
  setExpandedOverlay: (id: string | null) => void;
  duration: number;
}

const TextTab: React.FC<TextTabProps> = ({
  overlays,
  onAdd,
  onUpdate,
  onRemove,
  expandedOverlay,
  setExpandedOverlay,
  duration,
}) => {
  const colors = ['#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">テキストオーバーレイ</h3>
        <button
          onClick={onAdd}
          className="flex items-center gap-1 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 rounded-lg text-sm transition-colors"
        >
          <Plus size={14} />
          追加
        </button>
      </div>

      {overlays.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">
          テキストを追加して広告を作成しましょう
        </p>
      ) : (
        <div className="space-y-2">
          {overlays.map((overlay) => (
            <div key={overlay.id} className="bg-dark-200 rounded-lg overflow-hidden">
              <div
                className="flex items-center justify-between p-3 cursor-pointer hover:bg-dark-100 transition-colors"
                onClick={() => setExpandedOverlay(expandedOverlay === overlay.id ? null : overlay.id)}
              >
                <span className="text-sm truncate flex-1">{overlay.text}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); onRemove(overlay.id); }}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                  {expandedOverlay === overlay.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </div>
              </div>

              {expandedOverlay === overlay.id && (
                <div className="p-3 border-t border-dark-100 space-y-3">
                  {/* Text input */}
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">テキスト</label>
                    <input
                      type="text"
                      value={overlay.text}
                      onChange={(e) => onUpdate(overlay.id, { text: e.target.value })}
                      className="w-full bg-dark-300 border border-dark-100 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
                    />
                  </div>

                  {/* Font size */}
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">
                      フォントサイズ: {overlay.fontSize}px
                    </label>
                    <input
                      type="range"
                      min={12}
                      max={120}
                      value={overlay.fontSize}
                      onChange={(e) => onUpdate(overlay.id, { fontSize: parseInt(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  {/* Color */}
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">色</label>
                    <div className="flex gap-2 flex-wrap">
                      {colors.map((color) => (
                        <button
                          key={color}
                          onClick={() => onUpdate(overlay.id, { color })}
                          className={`w-6 h-6 rounded border-2 ${
                            overlay.color === color ? 'border-primary-500' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <input
                        type="color"
                        value={overlay.color}
                        onChange={(e) => onUpdate(overlay.id, { color: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Position */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">X位置</label>
                      <input
                        type="number"
                        value={overlay.x}
                        onChange={(e) => onUpdate(overlay.id, { x: parseInt(e.target.value) })}
                        className="w-full bg-dark-300 border border-dark-100 rounded px-2 py-1 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">Y位置</label>
                      <input
                        type="number"
                        value={overlay.y}
                        onChange={(e) => onUpdate(overlay.id, { y: parseInt(e.target.value) })}
                        className="w-full bg-dark-300 border border-dark-100 rounded px-2 py-1 text-sm"
                      />
                    </div>
                  </div>

                  {/* Time range */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">
                        開始: {formatTime(overlay.startTime)}
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.1}
                        value={overlay.startTime}
                        onChange={(e) => onUpdate(overlay.id, { startTime: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">
                        終了: {formatTime(overlay.endTime)}
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.1}
                        value={overlay.endTime}
                        onChange={(e) => onUpdate(overlay.id, { endTime: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface AspectTabProps {
  aspectRatio: string;
  onChange: (ratio: any) => void;
}

const AspectTab: React.FC<AspectTabProps> = ({ aspectRatio, onChange }) => {
  return (
    <div className="space-y-4">
      <h3 className="font-medium">アスペクト比</h3>
      <p className="text-xs text-gray-400">
        広告プラットフォームに最適なサイズを選択
      </p>

      <div className="space-y-2">
        {ASPECT_RATIOS.map((config) => (
          <button
            key={config.ratio}
            onClick={() => onChange(config.ratio)}
            className={`w-full p-3 rounded-lg border transition-all ${
              aspectRatio === config.ratio
                ? 'border-primary-500 bg-primary-500/10'
                : 'border-dark-100 hover:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-3">
              {/* Aspect ratio preview */}
              <div
                className={`bg-dark-100 rounded ${
                  config.ratio === '16:9' ? 'w-10 h-6' :
                  config.ratio === '9:16' ? 'w-6 h-10' :
                  config.ratio === '1:1' ? 'w-8 h-8' :
                  config.ratio === '4:5' ? 'w-7 h-9' :
                  'w-10 h-6'
                }`}
              />
              <div className="text-left">
                <p className="font-medium text-sm">{config.label}</p>
                <p className="text-xs text-gray-400">{config.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

interface SettingsTabProps {
  settings: {
    format: string;
    quality: string;
  };
  onChange: (settings: any) => void;
}

const SettingsTab: React.FC<SettingsTabProps> = ({ settings, onChange }) => {
  return (
    <div className="space-y-6">
      <h3 className="font-medium">エクスポート設定</h3>

      {/* Format */}
      <div>
        <label className="text-sm text-gray-400 block mb-2">出力フォーマット</label>
        <div className="grid grid-cols-2 gap-2">
          {['mp4', 'webm'].map((format) => (
            <button
              key={format}
              onClick={() => onChange({ format })}
              className={`py-2 px-3 rounded-lg border text-sm uppercase transition-colors ${
                settings.format === format
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : 'border-dark-100 hover:border-gray-600'
              }`}
            >
              {format}
            </button>
          ))}
        </div>
      </div>

      {/* Quality */}
      <div>
        <label className="text-sm text-gray-400 block mb-2">画質</label>
        <div className="space-y-2">
          {[
            { value: 'high', label: '高画質', desc: '最高の品質 - 広告用推奨' },
            { value: 'medium', label: '中画質', desc: 'バランスの良い品質' },
            { value: 'low', label: '低画質', desc: '小さいファイルサイズ' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => onChange({ quality: option.value })}
              className={`w-full p-3 rounded-lg border text-left transition-colors ${
                settings.quality === option.value
                  ? 'border-primary-500 bg-primary-500/10'
                  : 'border-dark-100 hover:border-gray-600'
              }`}
            >
              <p className="font-medium text-sm">{option.label}</p>
              <p className="text-xs text-gray-400">{option.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-dark-200 rounded-lg p-4">
        <h4 className="text-sm font-medium mb-2">広告用の推奨設定</h4>
        <ul className="text-xs text-gray-400 space-y-1">
          <li>• Meta広告: 1:1 または 9:16、高画質</li>
          <li>• Google広告: 16:9、高画質</li>
          <li>• 動画の長さは15秒以下が推奨</li>
          <li>• 最初の3秒で視聴者を引きつける</li>
        </ul>
      </div>
    </div>
  );
};
