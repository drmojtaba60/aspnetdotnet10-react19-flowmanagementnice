import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WorkspaceUser = {
  id: string;
  fullName: string;
  email: string;
  role: "admin" | "manager" | "member";
  active: boolean;
};

type UserState = {
  users: WorkspaceUser[];
  setUsers: (users: WorkspaceUser[]) => void;
};

const initialUsers: WorkspaceUser[] = [
  {
    id: "user-1",
    fullName: "سارا محمدی",
    email: "sara.mohammadi@company.ir",
    role: "manager",
    active: true,
  },
  {
    id: "user-2",
    fullName: "علی رضایی",
    email: "ali.rezaei@company.ir",
    role: "member",
    active: true,
  },
  {
    id: "user-3",
    fullName: "نگار کریمی",
    email: "negar.karimi@company.ir",
    role: "member",
    active: true,
  },
];

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({ users: initialUsers, setUsers: (users) => set({ users }) }),
    { name: "flow-workspace-users" },
  ),
);
