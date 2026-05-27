import { create } from "zustand";

interface AppState {
  darkMode: boolean;
  sidebarOpen: boolean;
  timelineOpen: boolean;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  toggleTimeline: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  darkMode: false,
  sidebarOpen: true,
  timelineOpen: false,
  toggleDarkMode: () =>
    set((s) => {
      const next = !s.darkMode;
      document.documentElement.classList.toggle("dark", next);
      return { darkMode: next };
    }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleTimeline: () => set((s) => ({ timelineOpen: !s.timelineOpen })),
}));
