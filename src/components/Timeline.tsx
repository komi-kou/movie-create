import { useRef, useCallback, useState } from 'react';
import { Scissors } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { formatTime } from '../utils/time';

export const Timeline: React.FC = () => {
  const {
    project,
    trimRange,
    setTrimRange,
    currentTime,
    setCurrentTime,
    textOverlays,
  } = useEditorStore();

  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'start' | 'end' | 'playhead' | null>(null);

  const handleMouseDown = useCallback((type: 'start' | 'end' | 'playhead') => {
    setIsDragging(type);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !timelineRef.current || !project) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const time = (x / rect.width) * project.duration;

    if (isDragging === 'start') {
      setTrimRange({ ...trimRange, start: Math.min(time, trimRange.end - 0.1) });
    } else if (isDragging === 'end') {
      setTrimRange({ ...trimRange, end: Math.max(time, trimRange.start + 0.1) });
    } else if (isDragging === 'playhead') {
      setCurrentTime(time);
    }
  }, [isDragging, project, trimRange, setTrimRange, setCurrentTime]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  const handleTimelineClick = useCallback((e: React.MouseEvent) => {
    if (!timelineRef.current || !project || isDragging) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * project.duration;
    setCurrentTime(time);
  }, [project, setCurrentTime, isDragging]);

  if (!project) return null;

  const trimDuration = trimRange.end - trimRange.start;

  return (
    <div className="h-48 bg-dark-300 border-t border-dark-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Scissors size={16} className="text-primary-500" />
          <span className="text-sm font-medium">タイムライン</span>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span>開始: {formatTime(trimRange.start)}</span>
          <span>終了: {formatTime(trimRange.end)}</span>
          <span className="text-primary-400">長さ: {formatTime(trimDuration)}</span>
        </div>
      </div>

      {/* Timeline container */}
      <div
        ref={timelineRef}
        className="relative h-24 bg-dark-400 rounded-lg cursor-pointer select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleTimelineClick}
      >
        {/* Time markers */}
        <div className="absolute top-0 left-0 right-0 h-5 flex items-center border-b border-dark-100">
          {Array.from({ length: 11 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-xs text-gray-500"
              style={{ left: `${i * 10}%`, transform: 'translateX(-50%)' }}
            >
              {formatTime((project.duration / 10) * i)}
            </div>
          ))}
        </div>

        {/* Video track */}
        <div className="absolute top-6 left-0 right-0 h-10 bg-dark-200 mx-2 rounded">
          <div className="h-full bg-gradient-to-r from-primary-900 to-primary-700 rounded flex items-center justify-center">
            <span className="text-xs text-primary-300">{project.name}</span>
          </div>
        </div>

        {/* Text overlay tracks */}
        <div className="absolute top-[70px] left-0 right-0 h-6 mx-2">
          {textOverlays.map((overlay) => (
            <div
              key={overlay.id}
              className="absolute h-5 bg-green-600/50 border border-green-500 rounded text-xs flex items-center justify-center overflow-hidden"
              style={{
                left: `${(overlay.startTime / project.duration) * 100}%`,
                width: `${((overlay.endTime - overlay.startTime) / project.duration) * 100}%`,
              }}
            >
              <span className="truncate px-1 text-green-200">{overlay.text}</span>
            </div>
          ))}
        </div>

        {/* Trim handles */}
        <div
          className="absolute top-5 bottom-0 w-1 bg-yellow-500 cursor-ew-resize z-20 group"
          style={{ left: `${(trimRange.start / project.duration) * 100}%` }}
          onMouseDown={(e) => { e.stopPropagation(); handleMouseDown('start'); }}
        >
          <div className="absolute -left-2 top-0 w-4 h-6 bg-yellow-500 rounded-t flex items-center justify-center">
            <div className="w-0.5 h-3 bg-yellow-900 rounded" />
          </div>
        </div>

        <div
          className="absolute top-5 bottom-0 w-1 bg-yellow-500 cursor-ew-resize z-20 group"
          style={{ left: `${(trimRange.end / project.duration) * 100}%` }}
          onMouseDown={(e) => { e.stopPropagation(); handleMouseDown('end'); }}
        >
          <div className="absolute -left-2 top-0 w-4 h-6 bg-yellow-500 rounded-t flex items-center justify-center">
            <div className="w-0.5 h-3 bg-yellow-900 rounded" />
          </div>
        </div>

        {/* Trim area highlight */}
        <div
          className="absolute top-5 bottom-0 bg-primary-500/10 border-y border-primary-500/30 pointer-events-none"
          style={{
            left: `${(trimRange.start / project.duration) * 100}%`,
            width: `${((trimRange.end - trimRange.start) / project.duration) * 100}%`,
          }}
        />

        {/* Playhead */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500 cursor-ew-resize z-30"
          style={{ left: `${(currentTime / project.duration) * 100}%` }}
          onMouseDown={(e) => { e.stopPropagation(); handleMouseDown('playhead'); }}
        >
          <div className="absolute -left-2 -top-1 w-4 h-4 bg-red-500 rounded-full" />
        </div>
      </div>

      {/* Quick trim buttons */}
      <div className="flex items-center gap-2 mt-3">
        <span className="text-xs text-gray-500">クイックトリム:</span>
        <button
          onClick={() => setTrimRange({ start: currentTime, end: trimRange.end })}
          className="px-2 py-1 text-xs bg-dark-200 hover:bg-dark-100 rounded transition-colors"
        >
          開始点を設定
        </button>
        <button
          onClick={() => setTrimRange({ start: trimRange.start, end: currentTime })}
          className="px-2 py-1 text-xs bg-dark-200 hover:bg-dark-100 rounded transition-colors"
        >
          終了点を設定
        </button>
        <button
          onClick={() => setTrimRange({ start: 0, end: project.duration })}
          className="px-2 py-1 text-xs bg-dark-200 hover:bg-dark-100 rounded transition-colors"
        >
          リセット
        </button>
      </div>
    </div>
  );
};
