import { create } from "zustand";
import { AppSettings, defaultSettings } from "@/types";
import { MatImage } from "@/contexts/images-context";
import { normalizeMatSize } from "@/utils/svg-utils";

export interface WorkspaceStateSnapshot {
  settings: AppSettings;
  images: MatImage[];
}

export interface WorkspaceStore {
  // App Mode
  appMode: "cutting-mat" | "template";
  setAppMode: (mode: "cutting-mat" | "template") => void;

  // Settings
  settings: AppSettings;
  updateSettings: (
    newSettings: Partial<AppSettings> | ((prev: AppSettings) => AppSettings)
  ) => void;
  resetSettings: () => void;
  importSettings: (json: string) => void;
  isLoaded: boolean;
  setIsLoaded: (loaded: boolean) => void;

  // Images
  images: MatImage[];
  selectedImageId: string | null;
  addImage: (image: Omit<MatImage, "id">) => void;
  updateImage: (id: string, update: Partial<MatImage>) => void;
  removeImage: (id: string) => void;
  clearImages: () => void;
  setSelectedImageId: (id: string | null) => void;

  // History
  past: WorkspaceStateSnapshot[];
  future: WorkspaceStateSnapshot[];
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;

  // Helpers
  pushToHistory: () => void;
  debouncedHistoryPush: () => void;
}

type ImageHistoryState = Pick<WorkspaceStateSnapshot, "images"> & {
  past: WorkspaceStateSnapshot[];
  future: WorkspaceStateSnapshot[];
};

function getBlobUrls(state: ImageHistoryState): Set<string> {
  const urls = new Set<string>();
  const addImages = (images: MatImage[]) => {
    images.forEach((image) => {
      if (image.url.startsWith("blob:")) urls.add(image.url);
    });
  };

  addImages(state.images);
  state.past.forEach((snapshot) => addImages(snapshot.images));
  state.future.forEach((snapshot) => addImages(snapshot.images));
  return urls;
}

function revokeUnusedBlobUrls(previous: ImageHistoryState, next: ImageHistoryState) {
  const retainedUrls = getBlobUrls(next);
  getBlobUrls(previous).forEach((url) => {
    if (!retainedUrls.has(url) && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(url);
    }
  });
}

let timeoutId: NodeJS.Timeout | null = null;

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  appMode: "cutting-mat",
  setAppMode: (mode) => set({ appMode: mode }),

  settings: defaultSettings,
  images: [],
  selectedImageId: null,
  isLoaded: false,
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,

  setIsLoaded: (loaded) => set({ isLoaded: loaded }),

  pushToHistory: () => {
    const state = get();
    const { settings, images, past } = state;
    const nextPast = [...past, { settings, images }];
    const next = { images, past: nextPast, future: [] };
    revokeUnusedBlobUrls(state, next);
    set({
      past: nextPast,
      future: next.future,
      canUndo: true,
      canRedo: false,
    });
  },

  debouncedHistoryPush: () => {
    if (!timeoutId) {
      get().pushToHistory();
    } else {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      timeoutId = null;
    }, 500);
  },

  updateSettings: (update) => {
    get().debouncedHistoryPush();
    set((state) => {
      const newSettings =
        typeof update === "function" ? update(state.settings) : { ...state.settings, ...update };
      const safeSettings = {
        ...newSettings,
        matSize: normalizeMatSize(newSettings.matSize),
      };
      if (state.isLoaded) {
        localStorage.setItem("cutting-mat-settings", JSON.stringify(safeSettings));
      }
      return { settings: safeSettings };
    });
  },

  resetSettings: () => {
    get().pushToHistory();
    set((state) => {
      if (state.isLoaded) {
        localStorage.setItem("cutting-mat-settings", JSON.stringify(defaultSettings));
      }
      return { settings: defaultSettings };
    });
  },

  importSettings: (json: string) => {
    try {
      const parsed = JSON.parse(json);
      get().pushToHistory();
      set((state) => {
        const newSettings = {
          ...defaultSettings,
          ...parsed,
          matSize: normalizeMatSize({ ...defaultSettings.matSize, ...parsed.matSize }),
        };
        if (state.isLoaded) {
          localStorage.setItem("cutting-mat-settings", JSON.stringify(newSettings));
        }
        return { settings: newSettings };
      });
    } catch (e) {
      console.error("Failed to parse settings JSON:", e);
    }
  },

  addImage: (image) => {
    get().pushToHistory();
    const newId = crypto.randomUUID();
    set((state) => ({
      images: [...state.images, { ...image, id: newId }],
      selectedImageId: newId,
    }));
  },

  updateImage: (id, update) => {
    get().debouncedHistoryPush();
    set((state) => ({
      images: state.images.map((img) => (img.id === id ? { ...img, ...update } : img)),
    }));
  },

  removeImage: (id) => {
    get().pushToHistory();
    set((state) => {
      const filtered = state.images.filter((img) => img.id !== id);
      return {
        images: filtered,
        selectedImageId: state.selectedImageId === id ? null : state.selectedImageId,
      };
    });
  },

  clearImages: () => {
    get().pushToHistory();
    set({ images: [], selectedImageId: null });
  },

  setSelectedImageId: (id) => set({ selectedImageId: id }),

  undo: () => {
    const { past, future, settings, images, isLoaded } = get();
    if (past.length === 0) return;

    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    const previousState = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    const nextFuture = [{ settings, images }, ...future];
    const next = {
      images: previousState.images,
      past: newPast,
      future: nextFuture,
    };

    set({
      past: newPast,
      future: nextFuture,
      settings: previousState.settings,
      images: previousState.images,
      canUndo: newPast.length > 0,
      canRedo: true,
    });
    if (isLoaded) {
      localStorage.setItem("cutting-mat-settings", JSON.stringify(previousState.settings));
    }
    revokeUnusedBlobUrls({ images, past, future }, next);
  },

  redo: () => {
    const { past, future, settings, images, isLoaded } = get();
    if (future.length === 0) return;

    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    const nextState = future[0];
    const newFuture = future.slice(1);
    const nextPast = [...past, { settings, images }];
    const next = {
      images: nextState.images,
      past: nextPast,
      future: newFuture,
    };

    set({
      past: nextPast,
      future: newFuture,
      settings: nextState.settings,
      images: nextState.images,
      canUndo: true,
      canRedo: newFuture.length > 0,
    });
    if (isLoaded) {
      localStorage.setItem("cutting-mat-settings", JSON.stringify(nextState.settings));
    }
    revokeUnusedBlobUrls({ images, past, future }, next);
  },
}));
