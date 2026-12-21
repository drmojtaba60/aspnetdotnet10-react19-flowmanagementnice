import { useState } from "react";
import { UserPlus } from "lucide-react";
import type { WorkspaceUser } from "../model/userStore";

type Props = {
  users: WorkspaceUser[];
  setUsers: (users: WorkspaceUser[]) => void;
  processName: string;
  assignedUserId: string | null;
  assignProcess: (processName: string, userId: string | null) => void;
};

export function UserManagementDialog({
  users,
  setUsers,
  processName,
  assignedUserId,
  assignProcess,
}: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<WorkspaceUser["role"]>("member");
  const duplicateEmail = users.some(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
  );

  function addUser() {
    if (!fullName.trim() || !email.includes("@") || duplicateEmail) return;
    setUsers([
      ...users,
      {
        id: `user-${Date.now()}`,
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        active: true,
      },
    ]);
    setFullName("");
    setEmail("");
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#e9e7f3] bg-[#faf9ff] p-3 dark:border-[#403d50] dark:bg-[#2a2835]">
        <label className="mb-2 block text-[9px] text-[#858895]">
          مسئول فرآیند «{processName}»
        </label>
        <select
          value={assignedUserId || ""}
          onChange={(event) =>
            assignProcess(processName, event.target.value || null)
          }
          className="h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
        >
          <option value="">بدون مسئول</option>
          {users
            .filter((user) => user.active)
            .map((user) => (
              <option key={user.id} value={user.id}>
                {user.fullName} — {user.email}
              </option>
            ))}
        </select>
        <p className="mt-2 text-[9px] text-[#999ca8]">
          مسئول انتخاب‌شده در سربرگ فرآیند نمایش داده می‌شود.
        </p>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold">
          اعضای فضای کاری ({users.length})
        </span>
        <span className="text-[9px] text-[#9699a5]">نام، ایمیل و نقش</span>
      </div>
      <div className="max-h-48 space-y-2 overflow-y-auto">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-2 rounded-lg border border-[#eeeef2] p-2.5 dark:border-[#40424b]"
          >
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eeeaff] text-[10px] font-bold text-[#7161e9]">
              {user.fullName
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[10px] font-semibold">
                {user.fullName}
              </div>
              <div className="mt-0.5 truncate text-[9px] text-[#9699a5]">
                {user.email}
              </div>
            </div>
            <span className="rounded-full bg-[#f3f2f8] px-2 py-1 text-[8px] text-[#747887] dark:bg-[#34323e]">
              {{ admin: "مدیر", manager: "سرپرست", member: "عضو" }[user.role]}
            </span>
            <button
              onClick={() => assignProcess(processName, user.id)}
              className={`rounded-md px-2 py-1 text-[9px] ${assignedUserId === user.id ? "bg-[#eeebff] text-[#6d5de4]" : "text-[#888b97] hover:bg-[#f5f4f8]"}`}
            >
              {assignedUserId === user.id ? "مسئول فعلی" : "تخصیص"}
            </button>
          </div>
        ))}
      </div>
      <div className="border-t border-[#eeeef2] pt-3 dark:border-[#3e4049]">
        <div className="mb-2 text-[10px] font-semibold">افزودن عضو</div>
        <div className="grid grid-cols-2 gap-2">
          <input
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="نام و نام خانوادگی"
            className="h-9 rounded-lg border border-[#e7e8ed] bg-white px-3 text-[9px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
          />
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ایمیل سازمانی"
            className="h-9 rounded-lg border border-[#e7e8ed] bg-white px-3 text-[9px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <select
            value={role}
            onChange={(event) =>
              setRole(event.target.value as WorkspaceUser["role"])
            }
            className="h-9 flex-1 rounded-lg border border-[#e7e8ed] bg-white px-3 text-[9px] dark:border-[#41434d] dark:bg-[#292b34]"
          >
            <option value="member">عضو</option>
            <option value="manager">سرپرست</option>
            <option value="admin">مدیر</option>
          </select>
          <button
            disabled={
              !fullName.trim() || !email.includes("@") || duplicateEmail
            }
            onClick={addUser}
            className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[#7161e9] text-[9px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <UserPlus size={13} />
            افزودن کاربر
          </button>
        </div>
      </div>
    </div>
  );
}
