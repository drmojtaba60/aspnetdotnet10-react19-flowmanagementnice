import type { Edge } from "@xyflow/react";
import type { FlowNode } from "../model/processStore";

export type FlowIssue = {
  code: string;
  title: string;
  detail: string;
  nodeId?: string;
};

/** Deterministic graph audit shared by the editor and its validation panel. */
export function validateFlow(nodes: FlowNode[], edges: Edge[]): FlowIssue[] {
  const issues: FlowIssue[] = [];
  const starts = nodes.filter((node) => node.data.subtitle === "شروع فرآیند");
  const ends = nodes.filter((node) => node.data.subtitle === "پایان فرآیند");
  if (starts.length === 0)
    issues.push({
      code: "missing-start",
      title: "نقطه شروع تعریف نشده",
      detail: "یک گره شروع به فرآیند اضافه کنید.",
    });
  if (starts.length > 1)
    issues.push({
      code: "multiple-starts",
      title: "چند نقطه شروع وجود دارد",
      detail: "برای وضوح مسیر، تنها یک نقطه شروع نگه دارید.",
      nodeId: starts[1].id,
    });
  if (ends.length === 0)
    issues.push({
      code: "missing-end",
      title: "نقطه پایان تعریف نشده",
      detail: "یک گره پایان به فرآیند اضافه کنید.",
    });
  const incoming = new Set(edges.map((edge) => edge.target));
  const outgoing = new Set(edges.map((edge) => edge.source));
  for (const node of nodes) {
    if (!incoming.has(node.id) && node.data.subtitle !== "شروع فرآیند") {
      issues.push({
        code: "orphan",
        title: `گره «${node.data.title}» ورودی ندارد`,
        detail: "این گام از هیچ مسیری قابل دسترسی نیست.",
        nodeId: node.id,
      });
    }
    if (!outgoing.has(node.id) && node.data.subtitle !== "پایان فرآیند") {
      issues.push({
        code: "dead-end",
        title: `گره «${node.data.title}» بن‌بست است`,
        detail: "برای این گام یک اتصال خروجی یا پایان فرآیند تعریف کنید.",
        nodeId: node.id,
      });
    }
    if (
      node.data.subtitle === "شرط و تصمیم" &&
      edges.filter((edge) => edge.source === node.id).length < 2
    ) {
      issues.push({
        code: "decision-branch",
        title: `شرط «${node.data.title}» شاخه کافی ندارد`,
        detail: "گره تصمیم باید حداقل دو مسیر خروجی داشته باشد.",
        nodeId: node.id,
      });
    }
  }
  return issues;
}
