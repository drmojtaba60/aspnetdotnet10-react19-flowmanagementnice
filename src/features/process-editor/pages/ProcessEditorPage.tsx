import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  statuses,
  types,
  useStore,
  type FlowNode,
} from "../model/processStore";
import { flowNodeTypes } from "../nodes/FlowNode";
import { validateFlow } from "../lib/validateFlow";
import { useStatusStyleStore } from "../model/statusStyleStore";
import {
  Activity,
  AlignCenter,
  ArrowLeft,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  CircleHelp,
  Clock3,
  Cloud,
  Copy,
  Download,
  Ellipsis,
  FileJson,
  Filter,
  Hand,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  UserPlus,
  Users,
  List,
  LogOut,
  Moon,
  MoreHorizontal,
  MousePointer2,
  PanelRightClose,
  Play,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sun,
  Target,
  Trash2,
  TriangleAlert,
  Upload,
  Undo2,
  Redo2,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { useUserStore } from "../../user-management";
import { useProcessCatalogStore } from "../../process-catalog";
import { ProcessEditorDialog } from "../components/ProcessEditorDialog";

function ProcessEditorPage({ onSignOut }: { onSignOut: () => void }) {
  const { nodes, setNodes, edges, setEdges, dark, setDark } = useStore();
  const { users, setUsers } = useUserStore();
  const { assignees: processAssignees, assign: assignProcess } =
    useProcessCatalogStore();
  const statusStyles = useStatusStyleStore((state) => state.styles);
  const [rfNodes, setRfNodes, onNodesChange] = useNodesState<FlowNode>(
    nodes as FlowNode[],
  );
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState(edges);
  const [selected, setSelected] = useState<string | null>("2");
  const [view, setView] = useState<"canvas" | "table">("canvas");
  const [tool, setTool] = useState("select");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [playing, setPlaying] = useState(false);
  const undoStack = useRef<{ nodes: FlowNode[]; edges: Edge[] }[]>([]);
  const redoStack = useRef<{ nodes: FlowNode[]; edges: Edge[] }[]>([]);
  const recordHistory = useCallback(() => {
    undoStack.current.push({
      nodes: structuredClone(rfNodes),
      edges: structuredClone(rfEdges),
    });
    if (undoStack.current.length > 100) undoStack.current.shift();
    redoStack.current = [];
  }, [rfNodes, rfEdges]);
  useEffect(() => {
    setNodes(rfNodes as FlowNode[]);
  }, [rfNodes]);
  useEffect(() => {
    setEdges(rfEdges);
  }, [rfEdges]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      )
        return;
      const key = event.key.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && key === "z") {
        event.preventDefault();
        const previous = undoStack.current.pop();
        if (previous) {
          redoStack.current.push({
            nodes: structuredClone(rfNodes),
            edges: structuredClone(rfEdges),
          });
          setRfNodes(previous.nodes);
          setRfEdges(previous.edges);
        }
      } else if ((event.ctrlKey || event.metaKey) && key === "y") {
        event.preventDefault();
        const next = redoStack.current.pop();
        if (next) {
          undoStack.current.push({
            nodes: structuredClone(rfNodes),
            edges: structuredClone(rfEdges),
          });
          setRfNodes(next.nodes);
          setRfEdges(next.edges);
        }
      } else if ((event.ctrlKey || event.metaKey) && key === "d") {
        event.preventDefault();
        const selectedNodes = rfNodes.filter(
          (node) => node.selected || node.id === selected,
        );
        if (selectedNodes.length) {
          recordHistory();
          const copies = selectedNodes.map((node) => ({
            ...structuredClone(node),
            id: String(Date.now() + Math.random()),
            position: { x: node.position.x + 40, y: node.position.y + 50 },
            selected: true,
          }));
          setRfNodes([
            ...rfNodes.map((node) => ({ ...node, selected: false })),
            ...copies,
          ]);
          setSelected(copies[0].id);
        }
      } else if (key === "delete" || key === "backspace") {
        const removeIds = new Set(
          rfNodes
            .filter((node) => node.selected || node.id === selected)
            .map((node) => node.id),
        );
        if (removeIds.size) {
          event.preventDefault();
          recordHistory();
          setRfNodes(rfNodes.filter((node) => !removeIds.has(node.id)));
          setRfEdges(
            rfEdges.filter(
              (edge) =>
                !removeIds.has(edge.source) && !removeIds.has(edge.target),
            ),
          );
          setSelected(null);
        }
      } else if (key === "escape") setSelected(null);
      else if ((event.ctrlKey || event.metaKey) && key === "a") {
        event.preventDefault();
        setRfNodes(rfNodes.map((node) => ({ ...node, selected: true })));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rfNodes, rfEdges, selected, recordHistory]);
  const [processName, setProcessName] = useState("درخواست خرید سازمانی");
  const assignedUserId = processAssignees[processName] ?? null;
  const assignedUser = users.find((user) => user.id === assignedUserId);
  const current = rfNodes.find((n) => n.id === selected);
  const validationIssues = validateFlow(rfNodes, rfEdges);
  const connect = useCallback(
    (p: Connection) => {
      recordHistory();
      setEdges(addEdge({ ...p, type: "default", animated: false }, rfEdges));
    },
    [rfEdges, recordHistory],
  );
  const update = (key: string, value: string | number) => {
    recordHistory();
    const next = rfNodes.map((n) =>
      n.id === selected ? { ...n, data: { ...n.data, [key]: value } } : n,
    ) as FlowNode[];
    setRfNodes(next);
    setNodes(next);
  };
  const addNode = (item: (typeof types)[number]) => {
    recordHistory();
    const id = String(Date.now());
    let next = [
      ...rfNodes,
      {
        id,
        type: "flow",
        position: { x: 360 + Math.random() * 120, y: 400 + Math.random() * 80 },
        data: {
          title: item.label,
          subtitle: item.label,
          status: 2,
          owner: "تعیین نشده",
          sla: "۱ روز",
          code: "PR-" + id.slice(-2),
        },
      },
    ] as FlowNode[];
    setRfNodes(next);
    setNodes(next);
    setSelected(id);
  };
  const save = () => {
    setNodes(rfNodes as FlowNode[]);
    setEdges(rfEdges);
  };
  const exportJson = () => {
    save();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ nodes: rfNodes, edges: rfEdges }, null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "process-flow.json";
    a.click();
  };
  const filtered = rfNodes.filter((n) => String(n.data.title).includes(query));
  return (
    <div className={dark ? "dark" : ""}>
      <div
        dir="rtl"
        className="flex h-screen min-h-[680px] flex-col overflow-hidden bg-[#f7f8fa] text-[#242731] dark:bg-[#17191f] dark:text-[#e8e9ee]"
      >
        <header className="z-20 flex h-[62px] shrink-0 items-center justify-between border-b border-[#e9ebef] bg-white px-5 dark:border-[#30333d] dark:bg-[#202229]">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#7060e8] text-white shadow-sm shadow-violet-200">
              <Workflow size={20} />
            </div>
            <div className="text-[16px] font-extrabold tracking-tight">
              روان<span className="mr-1 text-[#7564eb]">.</span>
            </div>
            <div className="mx-2 h-6 w-px bg-[#e8e9ee] dark:bg-[#393b43]" />
            <button
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] font-semibold hover:bg-[#f4f4f8] dark:hover:bg-[#30323a]"
              onClick={() => setModal("process")}
            >
              {processName}
              <ChevronDown size={14} className="text-[#9ca0ac]" />
            </button>
            <span className="rounded-md bg-[#f0eefc] px-2 py-1 text-[10px] font-semibold text-[#6c5de3] dark:bg-[#332f4c]">
              نسخه ۱.۴
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[10px] text-[#9296a3]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#29b47b]" />
              <Cloud size={14} /> ذخیره شد
            </div>
            <div className="h-6 w-px bg-[#e8e9ee] dark:bg-[#393b43]" />
            <button
              onClick={() => setDark(!dark)}
              className="grid h-8 w-8 place-items-center rounded-lg text-[#777b89] hover:bg-[#f3f4f7] dark:hover:bg-[#30323a]"
              title="تغییر پوسته"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="relative grid h-8 w-8 place-items-center rounded-lg text-[#777b89] hover:bg-[#f3f4f7]">
              <Bell size={17} />
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#f16b77]" />
            </button>
            <button
              onClick={() => setModal("users")}
              className="mr-1 flex items-center gap-2 border-r border-[#e8e9ee] pr-3 text-right dark:border-[#393b43]"
              title="مدیریت کاربران و مسئول فرآیند"
            >
              <div className="grid h-8 w-8 place-items-center rounded-full bg-[#e8e4ff] text-[11px] font-bold text-[#6858d9]">
                {assignedUser?.fullName
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("") || <UserPlus size={15} />}
              </div>
              <div>
                <div className="text-[11px] font-semibold">
                  {assignedUser?.fullName || "تعیین مسئول"}
                </div>
                <div className="text-[9px] text-[#979aa5]">
                  مسئول «{processName}»
                </div>
              </div>
            </button>
            <button
              onClick={onSignOut}
              title="خروج از حساب"
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-950/30"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <aside className="flex w-[222px] shrink-0 flex-col border-l border-[#e9ebef] bg-white px-3 py-4 dark:border-[#30333d] dark:bg-[#202229]">
            <div className="px-3 pb-3 text-[10px] font-bold tracking-wide text-[#a2a5b0]">
              فضای کاری
            </div>
            <nav className="space-y-1">
              <button className="side-link flex w-full items-center gap-3 rounded-lg bg-[#f1efff] px-3 py-2.5 text-[11px] font-semibold text-[#6655df] dark:bg-[#302d43]">
                <LayoutDashboard size={16} />
                نمای کلی
              </button>
              <button
                onClick={() => setView("canvas")}
                className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] text-[#666b78] dark:text-[#b8bac3]"
              >
                <Workflow size={16} />
                طراح فرآیند
                <span className="mr-auto rounded bg-[#f1f1f5] px-1.5 py-0.5 text-[9px] dark:bg-[#30323a]">
                  ۱۲
                </span>
              </button>
              <button
                onClick={() => setView("table")}
                className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] text-[#666b78] dark:text-[#b8bac3]"
              >
                <List size={16} />
                وضعیت گام‌ها
              </button>
              <button
                onClick={() => setModal("simulator")}
                className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] text-[#666b78] dark:text-[#b8bac3]"
              >
                <Activity size={16} />
                گزارش و تحلیل
              </button>
            </nav>
            <div className="mt-7 flex items-center justify-between px-3 pb-2">
              <span className="text-[10px] font-bold text-[#a2a5b0]">
                فرآیندهای من
              </span>
              <button
                onClick={() => setModal("process")}
                className="text-[#8c8f9c] hover:text-[#6c5ce7]"
              >
                <Plus size={15} />
              </button>
            </div>
            <div className="space-y-1">
              <button className="flex w-full items-center gap-2 rounded-lg bg-[#f7f6ff] px-3 py-2.5 text-right text-[10px] font-semibold text-[#5d50ca] dark:bg-[#2c293e] dark:text-[#b5aaff]">
                <span className="h-2 w-2 rounded-full bg-[#7564ed]" />
                {processName}
                <MoreHorizontal size={15} className="mr-auto" />
              </button>
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-right text-[10px] text-[#777b88]">
                <span className="h-2 w-2 rounded-full bg-[#35b786]" />
                فرآیند استخدام
              </button>
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-right text-[10px] text-[#777b88]">
                <span className="h-2 w-2 rounded-full bg-[#e7a743]" />
                رسیدگی به شکایات
              </button>
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-right text-[10px] text-[#777b88]">
                <span className="h-2 w-2 rounded-full bg-[#5695e8]" />
                آن‌بوردینگ مشتری
              </button>
            </div>
            <button
              className="mt-2 flex items-center gap-2 px-3 py-2 text-[10px] text-[#9a9da8] hover:text-[#7161e6]"
              onClick={() => setModal("process")}
            >
              <Plus size={14} />
              ایجاد فرآیند جدید
            </button>
            <div className="my-4 border-t border-[#eeeff3] dark:border-[#393b43]" />
            <div className="px-3 pb-2 text-[10px] font-bold text-[#a2a5b0]">
              ابزارها
            </div>
            <button
              onClick={() => setModal("simulator")}
              className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[10px] text-[#737785]"
            >
              <Play size={15} />
              شبیه‌ساز فرآیند
            </button>
            <button
              className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[10px] text-[#737785]"
              onClick={() => setModal("users")}
            >
              <Users size={15} />
              مدیریت کاربران
              <span className="mr-auto rounded-full bg-[#f0eefc] px-1.5 text-[9px] text-[#7564e9]">
                {users.length}
              </span>
            </button>
            <button
              className="side-link flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[10px] text-[#737785]"
              onClick={() => setModal("validation")}
            >
              <ShieldCheck size={15} />
              اعتبارسنجی ساختار
              <span className="mr-auto rounded-full bg-[#eaf7ef] px-1.5 text-[9px] text-[#35a773]">
                سالم
              </span>
            </button>
            <div className="mt-auto rounded-xl border border-[#eeedf4] bg-[#faf9ff] p-3 dark:border-[#3b3948] dark:bg-[#252330]">
              <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold">
                <Zap size={14} className="text-[#8b7af0]" />
                فضای کاری حرفه‌ای
              </div>
              <div className="mb-2 text-[9px] leading-5 text-[#9699a6]">
                فرآیندهایتان را با تیم به اشتراک بگذارید.
              </div>
              <button className="text-[9px] font-semibold text-[#6f5fe2]">
                مشاهده پلن‌ها ←
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 px-3 text-[9px] text-[#a0a3ae]">
              <CircleHelp size={14} />
              راهنما و پشتیبانی
            </div>
          </aside>
          <main className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-[66px] shrink-0 items-center justify-between border-b border-[#e9ebef] bg-white px-6 dark:border-[#30333d] dark:bg-[#202229]">
              <div>
                <div className="flex items-center gap-2 text-[14px] font-bold">
                  {view === "canvas" ? "طراحی فرآیند" : "وضعیت گام‌های فرآیند"}
                  <span className="rounded bg-[#f3f4f7] px-1.5 py-0.5 text-[9px] font-medium text-[#9295a1] dark:bg-[#30323a]">
                    {rfNodes.length} گام
                  </span>
                </div>
                <div className="mt-1 text-[9px] text-[#999ca8]">
                  فرآیندها <ChevronLeft size={10} className="inline" />{" "}
                  {processName}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setView(view === "canvas" ? "table" : "canvas")
                  }
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e8e9ef] px-2.5 text-[10px] text-[#656a78] hover:bg-[#f8f8fb] dark:border-[#40424b]"
                >
                  {view === "canvas" ? (
                    <List size={14} />
                  ) : (
                    <LayoutGrid size={14} />
                  )}
                  {view === "canvas" ? "نمای جدولی" : "نمای بوم"}
                </button>
                <button
                  onClick={() => setModal("simulator")}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e8e9ef] px-2.5 text-[10px] text-[#656a78] hover:bg-[#f8f8fb] dark:border-[#40424b]"
                >
                  <Play size={13} />
                  شبیه‌سازی
                </button>
                <button
                  onClick={exportJson}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e8e9ef] px-2.5 text-[10px] text-[#656a78] hover:bg-[#f8f8fb] dark:border-[#40424b]"
                >
                  <Share2 size={13} />
                  خروجی
                </button>
                <button
                  onClick={() => {
                    save();
                    setModal("saved");
                  }}
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-[#7161e9] px-3 text-[10px] font-semibold text-white shadow-sm hover:bg-[#6251d5]"
                >
                  <Check size={14} />
                  ذخیره تغییرات
                </button>
              </div>
            </div>
            <div className="flex min-h-0 flex-1">
              {view === "canvas" ? (
                <>
                  <section className="relative min-w-0 flex-1">
                    <div className="absolute inset-x-0 top-0 z-10 flex h-[49px] items-center justify-between border-b border-[#eaebef] bg-white/95 px-4 backdrop-blur dark:border-[#30333d] dark:bg-[#202229]/95">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setTool("select")}
                          className={`grid h-7 w-8 place-items-center rounded-md ${tool === "select" ? "bg-[#f0efff] text-[#6d5ce5]" : "text-[#858997] hover:bg-[#f6f6f8]"}`}
                          title="انتخاب"
                        >
                          <MousePointer2 size={15} />
                        </button>
                        <button
                          onClick={() => setTool("hand")}
                          className={`grid h-7 w-8 place-items-center rounded-md ${tool === "hand" ? "bg-[#f0efff] text-[#6d5ce5]" : "text-[#858997] hover:bg-[#f6f6f8]"}`}
                          title="ابزار دست"
                        >
                          <Hand size={15} />
                        </button>
                        <span className="mx-1 h-4 w-px bg-[#e8e9ee]" />
                        <button
                          onClick={() =>
                            window.dispatchEvent(
                              new KeyboardEvent("keydown", {
                                key: "z",
                                ctrlKey: true,
                              }),
                            )
                          }
                          className="grid h-7 w-7 place-items-center rounded-md text-[#858997] hover:bg-[#f6f6f8]"
                          title="واگرد (Ctrl+Z)"
                        >
                          <Undo2 size={14} />
                        </button>
                        <button
                          onClick={() =>
                            window.dispatchEvent(
                              new KeyboardEvent("keydown", {
                                key: "y",
                                ctrlKey: true,
                              }),
                            )
                          }
                          className="grid h-7 w-7 place-items-center rounded-md text-[#858997] hover:bg-[#f6f6f8]"
                          title="ازنو (Ctrl+Y)"
                        >
                          <Redo2 size={14} />
                        </button>
                        <span className="mx-1 h-4 w-px bg-[#e8e9ee]" />
                        <button
                          onClick={() => setModal("layout")}
                          className="flex h-7 items-center gap-1.5 rounded-md px-2 text-[10px] text-[#727685] hover:bg-[#f6f6f8]"
                        >
                          <AlignCenter size={14} />
                          چیدمان خودکار
                        </button>
                        <button
                          onClick={() => setModal("validation")}
                          className="flex h-7 items-center gap-1.5 rounded-md px-2 text-[10px] text-[#727685] hover:bg-[#f6f6f8]"
                        >
                          <ShieldCheck size={14} />
                          اعتبارسنجی
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-[#9699a5]">
                          آخرین ویرایش: همین حالا
                        </span>
                        <button
                          onClick={exportJson}
                          className="grid h-7 w-7 place-items-center rounded-md text-[#808491] hover:bg-[#f6f6f8]"
                          title="خروجی JSON"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => setModal("import")}
                          className="grid h-7 w-7 place-items-center rounded-md text-[#808491] hover:bg-[#f6f6f8]"
                          title="ورود JSON"
                        >
                          <Upload size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="absolute inset-0 top-[49px]">
                      <ReactFlow
                        nodes={rfNodes.map((n) => ({ ...n, type: "flow" }))}
                        edges={rfEdges}
                        nodeTypes={flowNodeTypes}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={connect}
                        onNodeClick={(_, n) => setSelected(n.id)}
                        onNodeDragStart={recordHistory}
                        onNodeDragStop={() => save()}
                        fitView
                        fitViewOptions={{ padding: 0.25 }}
                        minZoom={0.25}
                        maxZoom={2.5}
                        snapToGrid
                        snapGrid={[20, 20]}
                        selectionOnDrag={tool === "select"}
                        panOnDrag={tool === "hand" || tool === "select"}
                        multiSelectionKeyCode="Shift"
                        deleteKeyCode="Delete"
                      >
                        <Background
                          color={dark ? "#343741" : "#dfe1e8"}
                          gap={20}
                          size={1}
                        />
                        <Controls
                          position="bottom-right"
                          showInteractive={false}
                        />
                        <MiniMap
                          position="bottom-left"
                          pannable
                          zoomable
                          nodeColor={(n) =>
                            types.find(
                              (t) => t.label === (n.data as any)?.subtitle,
                            )?.color || "#8679e8"
                          }
                          maskColor={
                            dark
                              ? "rgba(15,16,20,.72)"
                              : "rgba(241,242,246,.75)"
                          }
                        />
                      </ReactFlow>
                    </div>
                    <div className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2">
                      <div className="flex items-center gap-1 rounded-xl border border-[#e8e9ef] bg-white p-1.5 shadow-lg shadow-[#24253a0c] dark:border-[#3a3d47] dark:bg-[#22252d]">
                        <span className="px-2 text-[9px] text-[#999ca8]">
                          افزودن گام
                        </span>
                        {types.map((t) => (
                          <button
                            key={t.type}
                            onClick={() => addNode(t)}
                            title={t.label}
                            className="flex h-7 items-center gap-1.5 rounded-lg px-2 text-[9px] text-[#666a78] hover:bg-[#f1efff] hover:text-[#6857dc] dark:text-[#c4c5cc]"
                          >
                            <t.icon size={13} style={{ color: t.color }} />
                            <span>{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>
                  <aside className="flex w-[265px] shrink-0 flex-col border-r border-[#e9ebef] bg-white dark:border-[#30333d] dark:bg-[#202229]">
                    <div className="flex h-[49px] items-center justify-between border-b border-[#eff0f3] px-4 dark:border-[#343640]">
                      <div className="flex items-center gap-2 text-[11px] font-bold">
                        <Settings size={14} className="text-[#7770ce]" />
                        ویژگی‌های گام
                      </div>
                      <button className="text-[#a0a3ae] hover:text-[#6d5ce5]">
                        <PanelRightClose size={15} />
                      </button>
                    </div>
                    {current ? (
                      <div className="scrollbar flex-1 overflow-y-auto p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <span className="text-[10px] font-semibold text-[#555967] dark:text-[#d2d3da]">
                            اطلاعات عمومی
                          </span>
                          <button className="text-[#a5a7b1]">
                            <MoreHorizontal size={16} />
                          </button>
                        </div>
                        <label className="mb-1.5 block text-[9px] text-[#898d99]">
                          عنوان گام
                        </label>
                        <input
                          value={String(current.data.title || "")}
                          onChange={(e) => update("title", e.target.value)}
                          className="mb-3 h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none focus:border-[#8878ed] dark:border-[#41434d] dark:bg-[#292b34]"
                        />
                        <label className="mb-1.5 block text-[9px] text-[#898d99]">
                          نوع گام
                        </label>
                        <select
                          value={String(current.data.subtitle || "گام اجرایی")}
                          onChange={(e) => update("subtitle", e.target.value)}
                          className="mb-3 h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                        >
                          {types.map((t) => (
                            <option key={t.type}>{t.label}</option>
                          ))}
                        </select>
                        <label className="mb-1.5 block text-[9px] text-[#898d99]">
                          شرح و توضیحات
                        </label>
                        <textarea
                          placeholder="توضیحات این مرحله را بنویسید..."
                          value={String(current.data.description || "")}
                          onChange={(e) =>
                            update("description", e.target.value)
                          }
                          className="mb-3 h-[68px] w-full resize-none rounded-lg border border-[#e7e8ed] bg-white px-3 py-2 text-[10px] outline-none focus:border-[#8878ed] dark:border-[#41434d] dark:bg-[#292b34]"
                        />
                        <label className="mb-1.5 block text-[9px] text-[#898d99]">
                          مسئول اجرا
                        </label>
                        <div className="relative mb-3">
                          <input
                            value={String(current.data.owner || "")}
                            onChange={(e) => update("owner", e.target.value)}
                            className="h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                          />
                          <div className="pointer-events-none absolute left-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-[#f0ebff] text-[8px] font-bold text-[#7868db]">
                            س‌م
                          </div>
                        </div>
                        <div className="mb-3 grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1.5 block text-[9px] text-[#898d99]">
                              زمان استاندارد (SLA)
                            </label>
                            <input
                              value={String(current.data.sla || "")}
                              onChange={(e) => update("sla", e.target.value)}
                              className="h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-[9px] text-[#898d99]">
                              کد مرحله
                            </label>
                            <input
                              value={String(current.data.code || "")}
                              onChange={(e) => update("code", e.target.value)}
                              className="mono h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                            />
                          </div>
                        </div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="text-[9px] text-[#898d99]">
                            وضعیت فعلی
                          </label>
                          <button
                            className="text-[9px] text-[#7565dd]"
                            onClick={() => setModal("statuses")}
                          >
                            تنظیم وضعیت‌ها
                          </button>
                        </div>
                        <select
                          value={Number(current.data.status ?? 2)}
                          onChange={(e) =>
                            update("status", Number(e.target.value))
                          }
                          className="mb-4 h-9 w-full rounded-lg border border-[#e7e8ed] bg-white px-3 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                        >
                          {statusStyles.map((style, i) => (
                            <option key={style.label} value={i}>
                              {style.label}
                            </option>
                          ))}
                        </select>
                        <div className="mb-2 border-t border-[#eff0f3] dark:border-[#383a44]" />
                        <button className="flex w-full items-center justify-between py-2 text-[10px] font-semibold">
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              size={14}
                              className="text-[#7770ce]"
                            />
                            چک‌لیست کنترل کیفیت
                          </span>
                          <Plus size={14} className="text-[#9699a5]" />
                        </button>
                        <div className="space-y-2 pb-3 pr-1 text-[9px] text-[#858895]">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              defaultChecked
                              className="accent-[#7564ec]"
                            />
                            بررسی کامل بودن اطلاعات ورودی
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              className="accent-[#7564ec]"
                            />
                            ثبت نتیجه در پرونده
                          </div>
                        </div>
                        <div className="border-t border-[#eff0f3] pt-2 dark:border-[#383a44]" />
                        <label className="mb-1.5 block text-[9px] text-[#898d99]">
                          یادداشت داخلی
                        </label>
                        <textarea
                          placeholder="یادداشت فقط برای اعضای تیم..."
                          className="h-[58px] w-full resize-none rounded-lg border border-[#e7e8ed] bg-white px-3 py-2 text-[10px] outline-none dark:border-[#41434d] dark:bg-[#292b34]"
                        />
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => {
                              setNodes(
                                rfNodes.filter(
                                  (n) => n.id !== selected,
                                ) as FlowNode[],
                              );
                              setRfNodes(
                                rfNodes.filter((n) => n.id !== selected),
                              );
                              setSelected(null);
                            }}
                            className="flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#f1dada] text-[9px] text-[#d56969] hover:bg-red-50"
                          >
                            <Trash2 size={13} />
                            حذف گام
                          </button>
                          <button
                            onClick={() => {
                              const n = rfNodes.find((x) => x.id === selected);
                              if (n) {
                                let c = {
                                  ...n,
                                  id: String(Date.now()),
                                  position: {
                                    x: n.position.x + 40,
                                    y: n.position.y + 60,
                                  },
                                };
                                setRfNodes([...rfNodes, c]);
                                setNodes([...rfNodes, c] as FlowNode[]);
                              }
                            }}
                            className="flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border border-[#e7e8ed] text-[9px] text-[#777b89] hover:bg-[#f7f7fa]"
                          >
                            <Copy size={13} />
                            تکثیر
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid flex-1 place-items-center text-[10px] text-[#9b9eaa]">
                        یک گام را برای ویرایش انتخاب کنید
                      </div>
                    )}
                    <div className="flex h-9 items-center justify-between border-t border-[#eff0f3] px-4 text-[9px] text-[#9b9eaa] dark:border-[#383a44]">
                      <span>ذخیره خودکار فعال</span>
                      <span className="mono">۱۱:۴۲:۰۸</span>
                    </div>
                  </aside>
                </>
              ) : (
                <div className="scrollbar flex-1 overflow-auto p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="text-[15px] font-bold">گام‌های فرآیند</h2>
                      <p className="mt-1 text-[10px] text-[#9699a5]">
                        مدیریت و پیگیری وضعیت تمام مراحل
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search
                          size={14}
                          className="absolute right-2.5 top-2.5 text-[#a0a3ae]"
                        />
                        <input
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="جستجو در گام‌ها..."
                          className="h-9 w-56 rounded-lg border border-[#e7e8ed] bg-white pr-8 text-[10px] outline-none focus:border-[#8b7aef] dark:border-[#41434d] dark:bg-[#252730]"
                        />
                      </div>
                      <button className="flex h-9 items-center gap-1 rounded-lg border border-[#e7e8ed] px-3 text-[10px] text-[#666a77]">
                        <Filter size={13} />
                        فیلتر
                      </button>
                    </div>
                  </div>
                  <div className="mb-5 grid grid-cols-4 gap-3">
                    {[
                      ["کل گام‌ها", rfNodes.length, "#7564e9", Boxes],
                      [
                        "در حال اجرا",
                        rfNodes.filter((n) => n.data.status === 2).length,
                        "#438ce4",
                        Activity,
                      ],
                      [
                        "تکمیل شده",
                        rfNodes.filter((n) => n.data.status === 5).length,
                        "#25a879",
                        CheckCircle2,
                      ],
                      [
                        "در انتظار",
                        rfNodes.filter((n) => n.data.status === 1).length,
                        "#e5a33b",
                        Clock3,
                      ],
                    ].map(([label, num, color, Icon]: any) => (
                      <div
                        key={label}
                        className="flex items-center justify-between rounded-xl border border-[#e9eaf0] bg-white p-4 dark:border-[#3b3d47] dark:bg-[#202229]"
                      >
                        <div>
                          <div className="text-[10px] text-[#9295a1]">
                            {label}
                          </div>
                          <div
                            className="mono mt-2 text-[21px] font-semibold"
                            style={{ color }}
                          >
                            {num}
                          </div>
                        </div>
                        <div
                          className="grid h-9 w-9 place-items-center rounded-lg"
                          style={{ background: color + "18", color }}
                        >
                          <Icon size={18} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-hidden rounded-xl border border-[#e8e9ee] bg-white dark:border-[#3b3d47] dark:bg-[#202229]">
                    <table className="w-full text-right">
                      <thead className="border-b border-[#eff0f3] bg-[#fafafb] text-[9px] text-[#858996] dark:border-[#383a44] dark:bg-[#252730]">
                        <tr>
                          {[
                            "عنوان گام",
                            "کد مرحله",
                            "مسئول اجرا",
                            "زمان SLA",
                            "وضعیت",
                            "",
                          ].map((x) => (
                            <th className="px-4 py-3 font-medium" key={x}>
                              {x}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((n, i) => (
                          <tr
                            key={n.id}
                            className="border-b border-[#f0f1f4] text-[10px] last:border-0 hover:bg-[#fafaff] dark:border-[#353741] dark:hover:bg-[#292b34]"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  className="grid h-7 w-7 place-items-center rounded-md"
                                  style={{
                                    background:
                                      (types.find(
                                        (t) => t.label === n.data.subtitle,
                                      )?.color || "#7564e9") + "18",
                                    color:
                                      types.find(
                                        (t) => t.label === n.data.subtitle,
                                      )?.color || "#7564e9",
                                  }}
                                >
                                  {React.createElement(
                                    types.find(
                                      (t) => t.label === n.data.subtitle,
                                    )?.icon || Boxes,
                                    { size: 14 },
                                  )}
                                </div>
                                <div className="font-semibold">
                                  {n.data.title}
                                  <div className="mt-0.5 text-[9px] font-normal text-[#9b9eaa]">
                                    {n.data.subtitle}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="mono px-4 py-3 text-[9px] text-[#858996]">
                              {n.data.code}
                            </td>
                            <td className="px-4 py-3 text-[#666a77]">
                              {n.data.owner}
                            </td>
                            <td className="px-4 py-3 text-[#666a77]">
                              {n.data.sla}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={Number(n.data.status ?? 2)}
                                onChange={(e) =>
                                  updateForNode(
                                    n.id,
                                    Number(e.target.value),
                                    rfNodes,
                                    setRfNodes,
                                    setNodes,
                                  )
                                }
                                className="rounded-full border-0 px-2 py-1 text-[9px] outline-none"
                                style={{
                                  background:
                                    statusStyles[Number(n.data.status ?? 2)]
                                      ?.color + "18",
                                  color:
                                    statusStyles[Number(n.data.status ?? 2)]
                                      ?.color,
                                }}
                              >
                                {statusStyles.map((style, j) => (
                                  <option key={style.label} value={j}>
                                    {style.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  setSelected(n.id);
                                  setView("canvas");
                                }}
                                className="rounded-md p-1.5 text-[#8a8d9a] hover:bg-[#f1efff] hover:text-[#7060e5]"
                                title="نمایش در بوم"
                              >
                                <Target size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </main>
          <footer className="flex h-[30px] shrink-0 items-center justify-between border-t border-[#e9ebef] bg-white px-5 text-[9px] text-[#989ba6] dark:border-[#30333d] dark:bg-[#202229]">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#31ad7a]" />
                همه تغییرات ذخیره شدند
              </span>
              <span>ذخیره خودکار فعال</span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                راهنمای میانبرها{" "}
                <span className="mono rounded border border-[#e7e8ed] px-1 dark:border-[#444650]">
                  ?
                </span>
              </span>
              <span>نسخه ۱.۴.۰</span>
            </div>
          </footer>
          <ProcessEditorDialog
            modal={modal}
            onClose={() => setModal("")}
            processName={processName}
            setProcessName={setProcessName}
            nodes={rfNodes as FlowNode[]}
            edges={rfEdges}
            selected={selected}
            setSelected={setSelected}
            setView={setView}
            playing={playing}
            setPlaying={setPlaying}
            users={users}
            setUsers={setUsers}
            assigneeId={assignedUserId}
            assignProcess={assignProcess}
            onReplaceGraph={(nextNodes, nextEdges) => {
              setRfNodes(nextNodes);
              setNodes(nextNodes);
              setRfEdges(nextEdges);
              setEdges(nextEdges);
            }}
            onAutoLayout={() => {
              const next = rfNodes.map((node, index) => ({
                ...node,
                position: {
                  x: 80 + (index % 3) * 290,
                  y: 140 + Math.floor(index / 3) * 190,
                },
              }));
              setRfNodes(next);
              setNodes(next as FlowNode[]);
            }}
            issues={validationIssues}
          />
        </div>
      </div>
    </div>
  );
}
function updateForNode(
  id: string,
  status: number,
  nodes: FlowNode[],
  onChange: (n: FlowNode[]) => void,
  setNodes: (n: FlowNode[]) => void,
) {
  const next = nodes.map((n) =>
    n.id === id ? { ...n, data: { ...n.data, status } } : n,
  );
  onChange(next);
  setNodes(next);
}
export default ProcessEditorPage;
