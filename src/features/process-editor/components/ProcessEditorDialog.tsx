import { useState } from "react";
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  CircleX,
  Clock3,
  FileJson,
  Flag,
  GitBranch,
  Layers,
  ListChecks,
  LoaderCircle,
  Pencil,
  Play,
  RotateCcw,
  Send,
  Settings,
  ShieldCheck,
  Sun,
  TriangleAlert,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { Edge } from "@xyflow/react";
import { types, type FlowNode } from "../model/processStore";
import type { FlowIssue } from "../lib/validateFlow";
import { useStatusStyleStore } from "../model/statusStyleStore";
import { UserManagementDialog } from "../../user-management/components/UserManagementDialog";
import type { WorkspaceUser } from "../../user-management/model/userStore";

type Props = {
  modal: string;
  onClose: () => void;
  processName: string;
  setProcessName: (name: string) => void;
  nodes: FlowNode[];
  edges: Edge[];
  selected: string | null;
  setSelected: (id: string | null) => void;
  setView: (view: "canvas" | "table") => void;
  playing: boolean;
  setPlaying: (playing: boolean) => void;
  users: WorkspaceUser[];
  setUsers: (users: WorkspaceUser[]) => void;
  assigneeId: string | null;
  assignProcess: (processName: string, userId: string | null) => void;
  onReplaceGraph: (nodes: FlowNode[], edges: Edge[]) => void;
  onAutoLayout: () => void;
  issues: FlowIssue[];
};

export function ProcessEditorDialog(props: Props) {
  const {
    modal,
    onClose,
    processName,
    setProcessName,
    nodes,
    edges,
    selected,
    setSelected,
    setView,
    playing,
    setPlaying,
    users,
    setUsers,
    assigneeId,
    assignProcess,
    onReplaceGraph,
    onAutoLayout,
    issues,
  } = props;
  if (!modal) return null;
  const { styles, updateStyle, resetStyles } = useStatusStyleStore();
  const [activeStatus, setActiveStatus] = useState(0);
  const selectedStyle = styles[activeStatus] ?? styles[0];
  const statusIcons = {
    Pencil,
    Clock3,
    LoaderCircle,
    BadgeCheck,
    CircleX,
    CheckCircle2,
    Flag,
    RotateCcw,
    Layers,
    ShieldCheck,
    GitBranch,
    ListChecks,
    Play,
    UserRound,
    Send,
    Sun,
  };
  const PreviewStatusIcon =
    statusIcons[selectedStyle.icon as keyof typeof statusIcons] ?? CheckCircle2;
  const activeNode = nodes.find((node) => node.id === selected);
  const title =
    (
      {
        simulator: "شبیه‌ساز فرآیند",
        validation: "اعتبارسنجی فرآیند",
        statuses: "تنظیم وضعیت‌ها",
        process: "مدیریت فرآیندها",
        users: "مدیریت کاربران و مسئول فرآیند",
        layout: "چیدمان خودکار",
        import: "ورود فایل فرآیند",
        saved: "عملیات موفق",
      } as Record<string, string>
    )[modal] ?? "فرآیند";

  function importFile(file?: File) {
    if (!file) return;
    void file.text().then((text) => {
      try {
        const parsed = JSON.parse(text) as {
          nodes?: FlowNode[];
          edges?: Edge[];
        };
        if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges))
          throw new Error("invalid graph");
        onReplaceGraph(parsed.nodes, parsed.edges);
        onClose();
      } catch {
        window.alert("فایل JSON معتبر نیست یا ساختار گراف را ندارد.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#15151b66] p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`w-full ${modal === "users" ? "max-w-[660px]" : "max-w-[430px]"} max-h-[88vh] overflow-y-auto rounded-2xl border border-[#e9eaf0] bg-white p-5 shadow-2xl dark:border-[#42444f] dark:bg-[#24262e]`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[13px] font-bold">
            {modal === "users" ? (
              <Users size={16} className="text-[#7564e9]" />
            ) : modal === "validation" ? (
              <ShieldCheck size={16} className="text-[#29a978]" />
            ) : (
              <Settings size={16} className="text-[#7564e9]" />
            )}
            {title}
          </div>
          <button onClick={onClose} className="text-[#9295a1]">
            <X size={17} />
          </button>
        </div>
        {modal === "users" ? (
          <UserManagementDialog
            users={users}
            setUsers={setUsers}
            processName={processName}
            assignedUserId={assigneeId}
            assignProcess={assignProcess}
          />
        ) : null}
        {modal === "simulator" ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#f8f7ff] p-4 dark:bg-[#302d40]">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#7564e9]" />
                مرحله جاری
              </div>
              <div className="text-[13px] font-bold">
                {activeNode?.data.title ?? "ثبت درخواست"}
              </div>
              <div className="mt-1 text-[9px] text-[#9295a1]">
                شبیه‌سازی مسیر فرآیند از نقطه شروع
              </div>
            </div>
            <div className="flex justify-between rounded-lg border border-[#ececf1] p-3 text-[10px] dark:border-[#3c3e48]">
              <span className="text-[#858895]">زمان کل تخمینی (SLA)</span>
              <span className="mono font-semibold">۷ ساعت و ۳۰ دقیقه</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPlaying(!playing)}
                className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-[#7161e9] text-[10px] font-semibold text-white"
              >
                <Play size={14} />
                {playing ? "توقف شبیه‌سازی" : "شروع شبیه‌سازی"}
              </button>
              <button
                onClick={() => {
                  const index = nodes.findIndex((node) => node.id === selected);
                  setSelected(nodes[(index + 1) % nodes.length]?.id ?? null);
                }}
                className="flex h-9 items-center gap-1 rounded-lg border border-[#e7e8ed] px-3 text-[10px]"
              >
                گام بعد ←
              </button>
            </div>
          </div>
        ) : null}
        {modal === "validation" ? (
          <div>
            <div
              className={`mb-4 flex items-center gap-3 rounded-xl border p-4 ${issues.length ? "border-[#f1dfbf] bg-[#fff9ed] text-[#b77b1c] dark:border-[#604a2c] dark:bg-[#382d1e]" : "border-[#d8f0e3] bg-[#f1fbf5] text-[#269668] dark:border-[#30553f] dark:bg-[#20382b]"}`}
            >
              {issues.length ? (
                <TriangleAlert size={20} />
              ) : (
                <CheckCircle2 size={20} />
              )}
              <div>
                <div className="text-[11px] font-semibold">
                  {issues.length
                    ? `${issues.length} مورد نیازمند بررسی`
                    : "ساختار فرآیند معتبر است"}
                </div>
                <div className="mt-1 text-[9px] opacity-80">
                  {issues.length
                    ? "برای رفتن به گره مشکل‌دار روی مورد کلیک کنید."
                    : "همه گام‌ها به مسیر فرآیند متصل هستند."}
                </div>
              </div>
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto text-[10px] text-[#6f7380]">
              {issues.length
                ? issues.map((issue, index) => (
                    <button
                      key={`${issue.code}-${index}`}
                      onClick={() => {
                        if (issue.nodeId) {
                          setSelected(issue.nodeId);
                          setView("canvas");
                        }
                        onClose();
                      }}
                      className="flex w-full items-start gap-2 rounded-lg border border-[#f0e7d6] p-3 text-right hover:bg-[#fffaf1]"
                    >
                      <TriangleAlert
                        size={14}
                        className="mt-0.5 shrink-0 text-[#d99a35]"
                      />
                      <span>
                        <span className="block font-semibold">
                          {issue.title}
                        </span>
                        <span className="mt-1 block text-[9px] text-[#9295a1]">
                          {issue.detail}
                        </span>
                      </span>
                    </button>
                  ))
                : [
                    "نقطه شروع و پایان",
                    "گره‌های بدون ورودی",
                    "بن‌بست‌ها و مسیرهای ناقص",
                    "شاخه‌های شرطی",
                  ].map((item) => (
                    <div key={item} className="flex justify-between">
                      {item}
                      <span className="flex items-center gap-1 text-[#25a576]">
                        <Check size={13} />
                        بدون مشکل
                      </span>
                    </div>
                  ))}
            </div>
          </div>
        ) : null}
        {modal === "statuses" ? (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto rounded-xl bg-slate-50 p-1.5 dark:bg-[#1c1d25]">
              {styles.map((style, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStatus(index)}
                  className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[9px] transition ${activeStatus === index ? "bg-white text-violet-700 shadow-sm dark:bg-[#34313f] dark:text-violet-300" : "text-slate-500 hover:bg-white/70"}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: style.color }}
                  />
                  <span className="truncate">{style.label}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-[1fr_118px] gap-4">
              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1.5 block text-[9px] text-slate-500">
                    نام نمایشی وضعیت
                  </span>
                  <input
                    value={selectedStyle.label}
                    onChange={(event) =>
                      updateStyle(activeStatus, { label: event.target.value })
                    }
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[10px] outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-[#292b34]"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[9px] text-slate-500">
                    رنگ شاخص
                  </span>
                  <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2 dark:border-slate-700">
                    <input
                      type="color"
                      value={selectedStyle.color}
                      onChange={(event) =>
                        updateStyle(activeStatus, { color: event.target.value })
                      }
                      className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="mono text-[9px] uppercase text-slate-500">
                      {selectedStyle.color}
                    </span>
                  </div>
                </label>
              </div>
              <div>
                <span className="mb-1.5 block text-[9px] text-slate-500">
                  پیش‌نمایش زنده
                </span>
                <div className="grid h-[91px] place-items-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#292b34]">
                  <div className="flex flex-col items-center gap-2">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl"
                      style={{
                        color: selectedStyle.color,
                        background: `${selectedStyle.color}18`,
                      }}
                    >
                      <PreviewStatusIcon size={18} />
                    </span>
                    <span
                      className="rounded-full px-2 py-1 text-[8px] font-semibold"
                      style={{
                        color: selectedStyle.color,
                        background: `${selectedStyle.color}18`,
                      }}
                    >
                      {selectedStyle.label}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <span className="mb-2 block text-[9px] text-slate-500">
                انتخاب آیکون وضعیت
              </span>
              <div className="grid grid-cols-8 gap-1.5">
                {Object.entries(statusIcons).map(([name, Icon]) => (
                  <button
                    key={name}
                    title={name}
                    onClick={() => updateStyle(activeStatus, { icon: name })}
                    className={`grid h-8 w-8 place-items-center rounded-lg transition ${selectedStyle.icon === name ? "bg-violet-100 text-violet-700 ring-1 ring-violet-300 dark:bg-violet-950" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"}`}
                  >
                    <Icon size={15} />
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={resetStyles}
              className="text-[9px] text-slate-400 hover:text-violet-600"
            >
              بازگردانی تنظیمات پیش‌فرض
            </button>
          </div>
        ) : null}
        {modal === "process" ? (
          <div>
            <p className="mb-3 text-[10px] text-[#858895]">
              فرآیند موردنظر را انتخاب کنید یا یک فرآیند جدید بسازید.
            </p>
            {[
              "درخواست خرید سازمانی",
              "فرآیند استخدام",
              "رسیدگی به شکایات",
              "+ ایجاد فرآیند جدید",
            ].map((name) => (
              <button
                key={name}
                onClick={() => {
                  setProcessName(name.includes("ایجاد") ? "فرآیند جدید" : name);
                  onClose();
                }}
                className="mb-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-right text-[10px] hover:bg-[#f6f5fb]"
              >
                {name}
              </button>
            ))}
          </div>
        ) : null}
        {modal === "layout" ? (
          <div>
            <p className="mb-4 text-[10px] leading-6 text-[#858895]">
              گره‌ها بر اساس ترتیب لایه‌ای مرتب می‌شوند. موقعیت فعلی گره‌ها
              تغییر خواهد کرد.
            </p>
            <button
              onClick={() => {
                onAutoLayout();
                onClose();
              }}
              className="h-9 w-full rounded-lg bg-[#7161e9] text-[10px] font-semibold text-white"
            >
              اجرای چیدمان خودکار
            </button>
          </div>
        ) : null}
        {modal === "import" ? (
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-[#d9d6ec] p-8 text-[10px] text-[#858895]">
            <FileJson size={25} className="text-[#7666e9]" />
            فایل JSON را انتخاب کنید
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(event) => importFile(event.target.files?.[0])}
            />
          </label>
        ) : null}
        {modal === "saved" ? (
          <div className="py-5 text-center text-[11px] text-[#27a579]">
            تغییرات با موفقیت ذخیره شد.
          </div>
        ) : null}
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="h-8 rounded-lg border border-[#e7e8ed] px-4 text-[10px] text-[#717582]"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
}
