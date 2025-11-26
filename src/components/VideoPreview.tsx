import React, { useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { formatTime } from '../utils/time';

export const VideoPreview: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const {
    project,
    currentTime,
    setCurrentTime,
    isPlaying,
    setIsPlaying,
    trimRange,
    textOverlays,
    aspectRatio,
  } = useEditorStore();

  const [volume, setVolume] = React.useState(1);
  const [isMuted, setIsMuted] = React.useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);

      // Auto-stop at trim end
      if (video.currentTime >= trimRange.end) {
        video.pause();
        setIsPlaying(false);
        video.currentTime = trimRange.start;
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [setCurrentTime, setIsPlaying, trimRange]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play();
    } else {
      video.pause();
    }
  }, [isPlaying]);

  const handlePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (currentTime >= trimRange.end || currentTime < trimRange.start) {
      video.currentTime = trimRange.start;
    }

    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying, currentTime, trimRange]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const time = parseFloat(e.target.value);
    video.currentTime = time;
    setCurrentTime(time);
  }, [setCurrentTime]);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const vol = parseFloat(e.target.value);
    video.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume || 1;
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const handleFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  }, []);

  if (!project?.videoUrl) return null;

  // Get container style based on aspect ratio
  const getContainerStyle = () => {
    const baseStyle = 'relative bg-black rounded-lg overflow-hidden';
    switch (aspectRatio) {
      case '9:16':
        return `${baseStyle} max-w-[300px] mx-auto`;
      case '1:1':
        return `${baseStyle} max-w-[400px] mx-auto aspect-square`;
      case '4:5':
        return `${baseStyle} max-w-[350px] mx-auto`;
      default:
        return `${baseStyle} w-full`;
    }
  };

  // Calculate which overlays should be visible at current time
  const visibleOverlays = textOverlays.filter(
    overlay => currentTime >= overlay.startTime && currentTime <= overlay.endTime
  );

  return (
    <div className="flex-1 flex flex-col p-4">
      {/* Video container */}
      <div className={getContainerStyle()}>
        <video
          ref={videoRef}
          src={project.videoUrl}
          className="w-full h-full object-contain"
          playsInline
        />

        {/* Text overlays preview */}
        <div className="absolute inset-0 pointer-events-none">
          {visibleOverlays.map(overlay => (
            <div
              key={overlay.id}
              style={{
                position: 'absolute',
                left: `${(overlay.x / project.width) * 100}%`,
                top: `${(overlay.y / project.height) * 100}%`,
                fontSize: `${overlay.fontSize * 0.5}px`,
                color: overlay.color,
                fontFamily: overlay.fontFamily,
                backgroundColor: overlay.backgroundColor || 'transparent',
                padding: overlay.padding ? `${overlay.padding}px` : undefined,
                whiteSpace: 'nowrap',
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              {overlay.text}
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 bg-dark-200 rounded-lg p-4">
        {/* Progress bar */}
        <div className="relative mb-3">
          <input
            type="range"
            min={0}
            max={project.duration}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-2 bg-dark-100 rounded-lg appearance-none cursor-pointer"
          />
          {/* Trim range indicator */}
          <div
            className="absolute top-0 h-2 bg-primary-500/30 rounded-lg pointer-events-none"
            style={{
              left: `${(trimRange.start / project.duration) * 100}%`,
              width: `${((trimRange.end - trimRange.start) / project.duration) * 100}%`,
            }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlayPause}
              className="w-10 h-10 flex items-center justify-center bg-primary-600 hover:bg-primary-700 rounded-full transition-colors"
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
            </button>

            <div className="flex items-center gap-2">
              <button onClick={toggleMute} className="text-gray-400 hover:text-white">
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-20"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              {formatTime(currentTime)} / {formatTime(project.duration)}
            </span>
            <span className="text-sm text-primary-400">
              選択範囲: {formatTime(trimRange.start)} - {formatTime(trimRange.end)}
            </span>
            <button
              onClick={handleFullscreen}
              className="text-gray-400 hover:text-white"
            >
              <Maximize size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
