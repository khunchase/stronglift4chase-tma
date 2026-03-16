import { create } from 'zustand';

export type Tab = 'workout' | 'progress' | 'program' | 'settings';
export type Page = 'tabs' | 'active-workout';

interface NavigationStore {
  currentTab: Tab;
  currentPage: Page;
  setTab: (tab: Tab) => void;
  pushPage: (page: Page) => void;
  goBack: () => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  currentTab: 'workout',
  currentPage: 'tabs',

  setTab: (tab) => set({ currentTab: tab }),

  pushPage: (page) => set({ currentPage: page }),

  goBack: () => set({ currentPage: 'tabs' }),
}));
