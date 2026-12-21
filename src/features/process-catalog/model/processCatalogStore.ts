import { create } from "zustand";
import { persist } from "zustand/middleware";

type ProcessCatalogState = {
  assignees: Record<string, string | null>;
  assign: (processName: string, userId: string | null) => void;
};

/** Process-level ownership is separate from editor canvas state. */
export const useProcessCatalogStore = create<ProcessCatalogState>()(
  persist(
    (set) => ({
      assignees: {
        "درخواست خرید سازمانی": "user-1",
        "فرآیند استخدام": "user-2",
      },
      assign: (processName, userId) =>
        set((state) => ({
          assignees: { ...state.assignees, [processName]: userId },
        })),
    }),
    { name: "flow-process-catalog" },
  ),
);
