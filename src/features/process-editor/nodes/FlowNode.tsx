import { Handle, Position } from "@xyflow/react";
import {
  BadgeCheck,
  CheckCircle2,
  CircleX,
  Clock3,
  Ellipsis,
  Flag,
  GitBranch,
  Layers,
  ListChecks,
  LoaderCircle,
  Pencil,
  RotateCcw,
  Send,
  ShieldCheck,
  Sun,
  UserRound,
} from "lucide-react";
import { types } from "../model/processStore";
import { useStatusStyleStore } from "../model/statusStyleStore";

export function FlowNodeView({ data, selected }: any) {
  const statusIndex = data.status ?? 2;
  const status = useStatusStyleStore(
    (state) => state.styles[statusIndex] ?? state.styles[2],
  );
  const iconMap = {
    Pencil,
    Clock3,
    LoaderCircle,
    BadgeCheck,
    CircleX,
    CheckCircle2,
    Flag,
    GitBranch,
    Layers,
    ListChecks,
    RotateCcw,
    Send,
    ShieldCheck,
    Sun,
    UserRound,
  };
  const StatusIcon =
    iconMap[status.icon as keyof typeof iconMap] ?? CheckCircle2;
  const type = types.find((item) => item.label === data.subtitle) ?? types[1];
  const TypeIcon = type.icon;
  const checklist =
    data.checklist ??
    (data.subtitle === "شروع فرآیند" || data.subtitle === "پایان فرآیند"
      ? "—"
      : "0/2");

  return (
    <div
      className={`workflow-node relative w-[304px] overflow-visible rounded-[17px] border bg-white text-right shadow-[0_5px_20px_rgba(28,39,74,.07)] transition-all dark:border-[#373943] dark:bg-[#22242d] ${selected ? "ring-2 ring-violet-400 ring-offset-2 dark:ring-offset-[#17191f]" : "hover:-translate-y-0.5 hover:shadow-[0_9px_25px_rgba(28,39,74,.12)]"}`}
      style={{ borderColor: selected ? "#8c7cf0" : "#e6e9f0" }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[3px] rounded-t-[17px]"
        style={{ background: status.color }}
      />
      <Handle type="target" position={Position.Top} id="top-in" />
      <Handle type="source" position={Position.Top} id="top-out" />
      <Handle type="target" position={Position.Right} id="right-in" />
      <Handle type="source" position={Position.Right} id="right-out" />
      <Handle type="target" position={Position.Bottom} id="bottom-in" />
      <Handle type="source" position={Position.Bottom} id="bottom-out" />
      <Handle type="target" position={Position.Left} id="left-in" />
      <Handle type="source" position={Position.Left} id="left-out" />

      <div className="px-[17px] pb-3 pt-[15px]">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 text-[9px] font-semibold text-[#8590a3] dark:text-[#a8afbe]">
            <span className="shrink-0" style={{ color: status.color }}>
              {status.label}
            </span>
            <span className="text-[#c2c7d1]">·</span>
            <span className="shrink-0">{data.subtitle}</span>
            {data.code && (
              <>
                <span className="text-[#c2c7d1]">·</span>
                <span className="mono shrink-0">{data.code}</span>
              </>
            )}
          </div>
          <div
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
            style={{ color: type.color, background: `${type.color}16` }}
          >
            <TypeIcon size={18} />
          </div>
        </div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="truncate text-[14px] font-bold text-[#293044] dark:text-[#f0f1f4]">
            {data.title}
          </h3>
          <button
            className="nodrag shrink-0 text-[#b0b6c3] hover:text-violet-600"
            aria-label="گزینه‌های گام"
          >
            <Ellipsis size={16} />
          </button>
        </div>
        <p className="min-h-[36px] text-[10px] leading-[1.9] text-[#8792a6] dark:text-[#a2a8b5]">
          {data.description ||
            "جزئیات و وضعیت این مرحله از فرآیند را پیگیری کنید."}
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-[#edf0f4] pt-3 text-[9px] text-[#8792a6] dark:border-[#393c46] dark:text-[#a2a8b5]">
          <span className="flex items-center gap-1.5" title="زمان استاندارد">
            <Clock3 size={12} />
            <span className="mono">{data.sla || "—"}</span>
          </span>
          <span className="flex items-center gap-1.5" title="چک‌لیست">
            <ListChecks size={13} />
            <span className="mono">{checklist}</span>
          </span>
          <span
            className="flex max-w-[122px] items-center gap-1.5 truncate"
            title={data.owner || "مسئول تعیین نشده"}
          >
            <UserRound size={12} />
            <span className="truncate">{data.owner || "مسئول تعیین نشده"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export const flowNodeTypes = { flow: FlowNodeView };
