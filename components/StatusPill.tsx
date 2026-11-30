import { TASK_LABEL, type TaskStatus } from "@/lib/types";

const STYLE: Record<TaskStatus, string> = {
  todo: "bg-stone-100 text-stone-700",
  doing: "bg-amber-50 text-amber-800",
  done: "bg-green-50 text-green-800",
};

export default function StatusPill({ status }: { status: TaskStatus }) {
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[status]}`}>{TASK_LABEL[status]}</span>;
}
