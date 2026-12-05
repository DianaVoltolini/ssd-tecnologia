export const statuses = {
  todo: "A fazer",
  active: "Em andamento",
  review: "Aguardando validação",
  blocked: "Bloqueado",
  done: "Concluído",
} as const;

export type Status = keyof typeof statuses;

export type AuditEntry = {
  id: string;
  position: number;
  title: string;
  outcome: string;
  owner: string;
  due_on: string;
  depends_on: string | null;
  checklist: string[];
  checked: number[];
  status: Status;
  blocker: string;
  next_action: string;
  review_on: string | null;
  evidence: string;
  validated_by: string;
  validated_at: string | null;
  history: { at: string; from: Status; to: Status; old_due: string; new_due: string; reason: string }[];
  updated_at: string;
};

export function dateLabel(value: string) {
  return value.slice(0, 10).split("-").reverse().join("/");
}

export function today() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function nextDelivery(items: AuditEntry[]) {
  const finished = new Set(items.filter((item) => item.status === "done").map((item) => item.id));
  return items.filter((item) => item.status !== "done" && item.status !== "blocked" &&
    (!item.depends_on || finished.has(item.depends_on)))
    .sort((a, b) => a.due_on.localeCompare(b.due_on) || a.position - b.position)[0];
}
