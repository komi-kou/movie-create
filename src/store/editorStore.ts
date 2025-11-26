import { create } from 'zustand';
import type { EditorState, TextOverlay, TrimRange, AspectRatio, VideoProject, ExportSettings } from '../types';

interface EditorActions {
  setProject: (project: VideoProject | null) => void;
  addTextOverlay: (overlay: Omit<TextOverlay, 'id'>) => void;
  updateTextOverlay: (id: string, updates: Partial<TextOverlay>) => void;
  removeTextOverlay: (id: string) => void;
  setTrimRange: (range: TrimRange) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setIsLoading: (loading: boolean, message?: string) => void;
  setFfmpegLoaded: (loaded: boolean) => void;
  setExportSettings: (settings: Partial<ExportSettings>) => void;
  resetProject: () => void;
}

const initialState: EditorState = {
  project: null,
  textOverlays: [],
  trimRange: { start: 0, end: 0 },
  aspectRatio: 'original',
  currentTime: 0,
  isPlaying: false,
  isLoading: false,
  loadingMessage: '',
  ffmpegLoaded: false,
  exportSettings: {
    format: 'mp4',
    quality: 'high',
    aspectRatio: 'original',
  },
};

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  ...initialState,

  setProject: (project) => {
    set({
      project,
      trimRange: project ? { start: 0, end: project.duration } : { start: 0, end: 0 },
      textOverlays: [],
      currentTime: 0,
      isPlaying: false,
    });
  },

  addTextOverlay: (overlay) => {
    const id = `text-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    set((state) => ({
      textOverlays: [...state.textOverlays, { ...overlay, id }],
    }));
  },

  updateTextOverlay: (id, updates) => {
    set((state) => ({
      textOverlays: state.textOverlays.map((overlay) =>
        overlay.id === id ? { ...overlay, ...updates } : overlay
      ),
    }));
  },

  removeTextOverlay: (id) => {
    set((state) => ({
      textOverlays: state.textOverlays.filter((overlay) => overlay.id !== id),
    }));
  },

  setTrimRange: (range) => {
    const project = get().project;
    if (project) {
      set({
        trimRange: {
          start: Math.max(0, range.start),
          end: Math.min(project.duration, range.end),
        },
      });
    }
  },

  setAspectRatio: (ratio) => {
    set({ aspectRatio: ratio });
  },

  setCurrentTime: (time) => {
    set({ currentTime: time });
  },

  setIsPlaying: (playing) => {
    set({ isPlaying: playing });
  },

  setIsLoading: (loading, message = '') => {
    set({ isLoading: loading, loadingMessage: message });
  },

  setFfmpegLoaded: (loaded) => {
    set({ ffmpegLoaded: loaded });
  },

  setExportSettings: (settings) => {
    set((state) => ({
      exportSettings: { ...state.exportSettings, ...settings },
    }));
  },

  resetProject: () => {
    set(initialState);
  },
}));
