import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProcessStatusStyle = { label: string; color: string; icon: string };
const initialStyles: ProcessStatusStyle[] = [
  { label: "پیش‌نویس", color: "#9ca3af", icon: "Pencil" },
  { label: "در انتظار", color: "#f59e0b", icon: "Clock3" },
  { label: "در حال اجرا", color: "#705cf6", icon: "LoaderCircle" },
  { label: "تأیید شده", color: "#16a37a", icon: "BadgeCheck" },
  { label: "رد شده", color: "#ef6472", icon: "CircleX" },
  { label: "تکمیل شده", color: "#19a87a", icon: "CheckCircle2" },
];

type StatusStyleState = {
  styles: ProcessStatusStyle[];
  updateStyle: (index: number, patch: Partial<ProcessStatusStyle>) => void;
  resetStyles: () => void;
};
export const useStatusStyleStore = create<StatusStyleState>()(
  persist(
    (set) => ({
      styles: initialStyles,
      updateStyle: (index, patch) =>
        set((state) => ({
          styles: state.styles.map((style, item) =>
            item === index ? { ...style, ...patch } : style,
          ),
        })),
      resetStyles: () => set({ styles: initialStyles }),
    }),
    { name: "flow-process-status-styles" },
  ),
);
