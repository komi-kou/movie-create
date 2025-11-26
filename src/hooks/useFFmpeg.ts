import { useRef, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { useEditorStore } from '../store/editorStore';
import type { TrimRange, TextOverlay, AspectRatio } from '../types';
import { ASPECT_RATIOS } from '../types';

export const useFFmpeg = () => {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const { setIsLoading, setFfmpegLoaded, ffmpegLoaded } = useEditorStore();

  const loadFFmpeg = useCallback(async () => {
    if (ffmpegLoaded && ffmpegRef.current) return ffmpegRef.current;

    setIsLoading(true, 'FFmpegを読み込み中...');

    try {
      const ffmpeg = new FFmpeg();
      ffmpegRef.current = ffmpeg;

      ffmpeg.on('log', ({ message }) => {
        console.log('[FFmpeg]', message);
      });

      ffmpeg.on('progress', ({ progress }) => {
        const percent = Math.round(progress * 100);
        setIsLoading(true, `処理中... ${percent}%`);
      });

      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      setFfmpegLoaded(true);
      setIsLoading(false);
      return ffmpeg;
    } catch (error) {
      console.error('FFmpeg load error:', error);
      setIsLoading(false);
      throw error;
    }
  }, [ffmpegLoaded, setIsLoading, setFfmpegLoaded]);

  const trimVideo = useCallback(async (
    videoFile: File,
    trimRange: TrimRange
  ): Promise<Blob> => {
    const ffmpeg = await loadFFmpeg();
    if (!ffmpeg) throw new Error('FFmpeg not loaded');

    setIsLoading(true, '動画をトリミング中...');

    try {
      const inputData = await fetchFile(videoFile);
      await ffmpeg.writeFile('input.mp4', inputData);

      const duration = trimRange.end - trimRange.start;

      await ffmpeg.exec([
        '-i', 'input.mp4',
        '-ss', trimRange.start.toString(),
        '-t', duration.toString(),
        '-c', 'copy',
        'output.mp4'
      ]);

      const data = await ffmpeg.readFile('output.mp4');
      const uint8Array = new Uint8Array(data as Uint8Array);
      const blob = new Blob([uint8Array], { type: 'video/mp4' });

      // Cleanup
      await ffmpeg.deleteFile('input.mp4');
      await ffmpeg.deleteFile('output.mp4');

      setIsLoading(false);
      return blob;
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, [loadFFmpeg, setIsLoading]);

  const changeAspectRatio = useCallback(async (
    videoFile: File,
    aspectRatio: AspectRatio,
    originalWidth: number,
    originalHeight: number
  ): Promise<Blob> => {
    const ffmpeg = await loadFFmpeg();
    if (!ffmpeg) throw new Error('FFmpeg not loaded');

    setIsLoading(true, 'アスペクト比を変更中...');

    try {
      const inputData = await fetchFile(videoFile);
      await ffmpeg.writeFile('input.mp4', inputData);

      let targetWidth: number;
      let targetHeight: number;

      if (aspectRatio === 'original') {
        targetWidth = originalWidth;
        targetHeight = originalHeight;
      } else {
        const config = ASPECT_RATIOS.find(r => r.ratio === aspectRatio);
        if (!config) throw new Error('Invalid aspect ratio');
        targetWidth = config.width;
        targetHeight = config.height;
      }

      // Use crop and scale filter for aspect ratio change
      await ffmpeg.exec([
        '-i', 'input.mp4',
        '-vf', `scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=decrease,pad=${targetWidth}:${targetHeight}:(ow-iw)/2:(oh-ih)/2:black`,
        '-c:a', 'copy',
        'output.mp4'
      ]);

      const data = await ffmpeg.readFile('output.mp4');
      const uint8Array = new Uint8Array(data as Uint8Array);
      const blob = new Blob([uint8Array], { type: 'video/mp4' });

      await ffmpeg.deleteFile('input.mp4');
      await ffmpeg.deleteFile('output.mp4');

      setIsLoading(false);
      return blob;
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, [loadFFmpeg, setIsLoading]);

  const addTextOverlays = useCallback(async (
    videoFile: File,
    overlays: TextOverlay[]
  ): Promise<Blob> => {
    const ffmpeg = await loadFFmpeg();
    if (!ffmpeg) throw new Error('FFmpeg not loaded');

    if (overlays.length === 0) {
      return videoFile;
    }

    setIsLoading(true, 'テキストを追加中...');

    try {
      const inputData = await fetchFile(videoFile);
      await ffmpeg.writeFile('input.mp4', inputData);

      // Build drawtext filter
      const textFilters = overlays.map((overlay) => {
        const escapedText = overlay.text.replace(/'/g, "\\'").replace(/:/g, "\\:");
        return `drawtext=text='${escapedText}':x=${overlay.x}:y=${overlay.y}:fontsize=${overlay.fontSize}:fontcolor=${overlay.color}:enable='between(t,${overlay.startTime},${overlay.endTime})'`;
      }).join(',');

      await ffmpeg.exec([
        '-i', 'input.mp4',
        '-vf', textFilters,
        '-c:a', 'copy',
        'output.mp4'
      ]);

      const data = await ffmpeg.readFile('output.mp4');
      const uint8Array = new Uint8Array(data as Uint8Array);
      const blob = new Blob([uint8Array], { type: 'video/mp4' });

      await ffmpeg.deleteFile('input.mp4');
      await ffmpeg.deleteFile('output.mp4');

      setIsLoading(false);
      return blob;
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, [loadFFmpeg, setIsLoading]);

  const exportVideo = useCallback(async (
    videoFile: File,
    trimRange: TrimRange,
    aspectRatio: AspectRatio,
    overlays: TextOverlay[],
    quality: 'high' | 'medium' | 'low',
    originalWidth: number,
    originalHeight: number
  ): Promise<Blob> => {
    const ffmpeg = await loadFFmpeg();
    if (!ffmpeg) throw new Error('FFmpeg not loaded');

    setIsLoading(true, '動画をエクスポート中...');

    try {
      const inputData = await fetchFile(videoFile);
      await ffmpeg.writeFile('input.mp4', inputData);

      const filters: string[] = [];
      const duration = trimRange.end - trimRange.start;

      // Quality settings
      const qualityMap = {
        high: { crf: '18', preset: 'slow' },
        medium: { crf: '23', preset: 'medium' },
        low: { crf: '28', preset: 'fast' },
      };
      const qSettings = qualityMap[quality];

      // Aspect ratio
      let targetWidth = originalWidth;
      let targetHeight = originalHeight;
      if (aspectRatio !== 'original') {
        const config = ASPECT_RATIOS.find(r => r.ratio === aspectRatio);
        if (config) {
          targetWidth = config.width;
          targetHeight = config.height;
        }
      }
      filters.push(`scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=decrease,pad=${targetWidth}:${targetHeight}:(ow-iw)/2:(oh-ih)/2:black`);

      // Text overlays
      overlays.forEach((overlay) => {
        const escapedText = overlay.text.replace(/'/g, "\\'").replace(/:/g, "\\:");
        filters.push(`drawtext=text='${escapedText}':x=${overlay.x}:y=${overlay.y}:fontsize=${overlay.fontSize}:fontcolor=${overlay.color}:enable='between(t,${overlay.startTime - trimRange.start},${overlay.endTime - trimRange.start})'`);
      });

      const filterStr = filters.join(',');

      await ffmpeg.exec([
        '-i', 'input.mp4',
        '-ss', trimRange.start.toString(),
        '-t', duration.toString(),
        '-vf', filterStr,
        '-c:v', 'libx264',
        '-crf', qSettings.crf,
        '-preset', qSettings.preset,
        '-c:a', 'aac',
        '-b:a', '128k',
        'output.mp4'
      ]);

      const data = await ffmpeg.readFile('output.mp4');
      const uint8Array = new Uint8Array(data as Uint8Array);
      const blob = new Blob([uint8Array], { type: 'video/mp4' });

      await ffmpeg.deleteFile('input.mp4');
      await ffmpeg.deleteFile('output.mp4');

      setIsLoading(false);
      return blob;
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, [loadFFmpeg, setIsLoading]);

  return {
    loadFFmpeg,
    trimVideo,
    changeAspectRatio,
    addTextOverlays,
    exportVideo,
    ffmpegLoaded,
  };
};
