import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Edge } from "@xyflow/react";
import {
  Boxes,
  CheckCircle2,
  Clock3,
  Flag,
  GitBranch,
  Layers,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";

export const statuses = [
  "پیش‌نویس",
  "در انتظار",
  "در حال اجرا",
  "تأیید شده",
  "رد شده",
  "تکمیل شده",
];
export const statusColors = [
  "#9ca3af",
  "#f59e0b",
  "#705cf6",
  "#16a37a",
  "#ef6472",
  "#19a87a",
];
export const types = [
  { type: "start", label: "شروع فرآیند", icon: Flag, color: "#31a77b" },
  { type: "task", label: "گام اجرایی", icon: Boxes, color: "#6c5ce7" },
  { type: "decision", label: "شرط و تصمیم", icon: GitBranch, color: "#f2a33a" },
  {
    type: "approval",
    label: "بررسی و تأیید",
    icon: ShieldCheck,
    color: "#3988e5",
  },
  { type: "subprocess", label: "زیرفرآیند", icon: Layers, color: "#8b6ce0" },
  { type: "wait", label: "انتظار زمانی", icon: Clock3, color: "#dd8b35" },
  { type: "error", label: "خطا و بازگشت", icon: RotateCcw, color: "#e36f83" },
  { type: "end", label: "پایان فرآیند", icon: CheckCircle2, color: "#20a77a" },
];
export type FlowNode = {
  id: string;
  type: string;
  selected?: boolean;
  position: { x: number; y: number };
  data: {
    title: string;
    subtitle?: string;
    status?: number;
    owner?: string;
    sla?: string;
    code?: string;
    description?: string;
    checklist?: string;
  };
};
const initial: FlowNode[] = [
  {
    id: "1",
    type: "flow",
    position: { x: -430, y: 300 },
    data: {
      title: "ثبت درخواست مرخصی",
      subtitle: "شروع فرآیند",
      status: 5,
      owner: "سیستم منابع انسانی",
      sla: "—",
      code: "HR-01",
      description: "درخواست مرخصی کارکنان ثبت و برای بررسی اولیه آماده می‌شود.",
      checklist: "1/1",
    },
  },
  {
    id: "2",
    type: "flow",
    position: { x: -80, y: 300 },
    data: {
      title: "اعتبارسنجی مانده مرخصی",
      subtitle: "بررسی و تأیید",
      status: 3,
      owner: "سیستم حضور و غیاب",
      sla: "2h",
      code: "HR-02",
      description: "بررسی خودکار سقف استحقاق سازمانی و موجودی مرخصی فرد.",
      checklist: "2/2",
    },
  },
  {
    id: "3",
    type: "flow",
    position: { x: 280, y: 300 },
    data: {
      title: "تأیید سرپرست مستقیم؟",
      subtitle: "شرط و تصمیم",
      status: 2,
      owner: "مدیر تیم",
      sla: "4h",
      code: "HR-03",
      description: "ارزیابی حجم کار تیمی و موافقت با تاریخ درخواستی.",
      checklist: "1/2",
    },
  },
  {
    id: "4",
    type: "flow",
    position: { x: 420, y: -100 },
    data: {
      title: "تصویب منابع انسانی",
      subtitle: "بررسی و تأیید",
      status: 1,
      owner: "مدیر منابع انسانی",
      sla: "6h",
      code: "HR-04",
      description: "کنترل نهایی ضوابط و ثبت حکم در کارتابل پرسنلی.",
      checklist: "0/2",
    },
  },
  {
    id: "5",
    type: "flow",
    position: { x: 920, y: 300 },
    data: {
      title: "بایگانی و اطلاع‌رسانی",
      subtitle: "پایان فرآیند",
      status: 5,
      owner: "سیستم اعلان‌ها",
      sla: "—",
      code: "HR-06",
      description: "ارسال پیام تأیید و همگام‌سازی تقویم تیم.",
      checklist: "0/1",
    },
  },
  {
    id: "6",
    type: "flow",
    position: { x: 420, y: 680 },
    data: {
      title: "اعلام رد یا تغییر تاریخ",
      subtitle: "خطا و بازگشت",
      status: 4,
      owner: "مدیر مستقیم",
      sla: "4h",
      code: "HR-05",
      description: "ثبت دلیل مخالفت و پیشنهاد تاریخ جایگزین به کارمند.",
      checklist: "0/1",
    },
  },
];
const initialEdges: Edge[] = [
  {
    id: "e1",
    source: "1",
    target: "2",
    type: "default",
    animated: true,
    style: { stroke: "#14a779", strokeWidth: 2.2 },
    markerEnd: { type: "arrowclosed", color: "#14a779" },
  },
  {
    id: "e2",
    source: "2",
    target: "3",
    type: "default",
    style: { stroke: "#7c72ff", strokeWidth: 2.2 },
    markerEnd: { type: "arrowclosed", color: "#7c72ff" },
  },
  {
    id: "e3",
    source: "3",
    target: "4",
    type: "default",
    label: "تأیید مدیر",
    style: { stroke: "#12a77b", strokeWidth: 2.5 },
    labelStyle: { fill: "#556174", fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.96 },
    markerEnd: { type: "arrowclosed", color: "#12a77b" },
  },
  {
    id: "e4",
    source: "4",
    target: "5",
    type: "default",
    label: "تصویب نهایی",
    style: { stroke: "#8751f2", strokeWidth: 2.5 },
    labelStyle: { fill: "#556174", fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.96 },
    markerEnd: { type: "arrowclosed", color: "#8751f2" },
  },
  {
    id: "e5",
    source: "3",
    target: "6",
    type: "default",
    label: "مخالفت",
    animated: true,
    style: { stroke: "#f04466", strokeWidth: 2.2, strokeDasharray: "7 5" },
    labelStyle: { fill: "#556174", fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.96 },
    markerEnd: { type: "arrowclosed", color: "#f04466" },
  },
  {
    id: "e6",
    source: "6",
    target: "5",
    type: "default",
    label: "بستن پرونده",
    style: { stroke: "#758196", strokeWidth: 2, strokeDasharray: "7 5" },
    labelStyle: { fill: "#556174", fontSize: 10, fontWeight: 600 },
    labelBgStyle: { fill: "#ffffff", fillOpacity: 0.96 },
    markerEnd: { type: "arrowclosed", color: "#758196" },
  },
];
type State = {
  nodes: FlowNode[];
  edges: Edge[];
  dark: boolean;
  setNodes: (n: FlowNode[]) => void;
  setEdges: (e: Edge[]) => void;
  setDark: (v: boolean) => void;
};
export const useStore = create<State>()(
  persist(
    (set) => ({
      nodes: initial,
      edges: initialEdges,
      dark: false,
      setNodes: (n) => set({ nodes: n }),
      setEdges: (e) => set({ edges: e }),
      setDark: (dark) => set({ dark }),
    }),
    { name: "flow-state-manager" },
  ),
);
