export interface VideoProject {
  id: string;
  name: string;
  videoFile: File | null;
  videoUrl: string | null;
  duration: number;
  width: number;
  height: number;
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  startTime: number;
  endTime: number;
  backgroundColor?: string;
  padding?: number;
}

export interface TrimRange {
  start: number;
  end: number;
}

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | 'original';

export interface AspectRatioConfig {
  label: string;
  ratio: AspectRatio;
  description: string;
  width: number;
  height: number;
}

export const ASPECT_RATIOS: AspectRatioConfig[] = [
  { label: '16:9', ratio: '16:9', description: 'YouTube / 横型広告', width: 1920, height: 1080 },
  { label: '9:16', ratio: '9:16', description: 'Instagram/TikTok リール', width: 1080, height: 1920 },
  { label: '1:1', ratio: '1:1', description: 'Instagram フィード', width: 1080, height: 1080 },
  { label: '4:5', ratio: '4:5', description: 'Facebook/Instagram フィード', width: 1080, height: 1350 },
  { label: 'オリジナル', ratio: 'original', description: '元の比率を維持', width: 0, height: 0 },
];

export interface ExportSettings {
  format: 'mp4' | 'webm';
  quality: 'high' | 'medium' | 'low';
  aspectRatio: AspectRatio;
}

export interface EditorState {
  project: VideoProject | null;
  textOverlays: TextOverlay[];
  trimRange: TrimRange;
  aspectRatio: AspectRatio;
  currentTime: number;
  isPlaying: boolean;
  isLoading: boolean;
  loadingMessage: string;
  ffmpegLoaded: boolean;
  exportSettings: ExportSettings;
}
