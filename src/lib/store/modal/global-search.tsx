import { create } from "zustand";

export type GlobalSearchState = {
  isOpen: boolean;
};

type GlobalSearchActions = {
  onOpen: () => void;
  onClose: () => void;
  toggle: () => void;
};

type GlobalSearchStore = GlobalSearchState & GlobalSearchActions;

export const useGlobalSearchStore = create<GlobalSearchStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
