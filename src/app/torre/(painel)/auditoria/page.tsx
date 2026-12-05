import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { readAudit } from "@/src/lib/torre/audit";
import { dateLabel, nextDelivery, statuses, today } from "@/src/lib/torre/audit-types";

const filters = [
  { key: "todos", label: "Todos" },
  { key: "semana", label: "Esta semana" },
  { key: "bloqueados", label: "Bloqueados" },
  { key: "validacao", label: "Aguardando validação" },
];

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const [{ items, unavailable }, { filtro }] = await Promise.all([readAudit(), searchParams]);
  const current = filters.some(({ key }) => key === filtro) ? filtro : "todos";
  const now = today();
  const monday = new Date(now + "T00:00:00Z");
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  const firstDay = monday.toISOString().slice(0, 10);
  const lastDay = sunday.toISOString().slice(0, 10);
  const next = nextDelivery(items);
  const visible = items.filter((item) => {
    if (current === "semana") return item.status !== "done" && item.due_on >= firstDay && item.due_on <= lastDay;
    if (current === "bloqueados") return item.status === "blocked";
    if (current === "validacao") return item.status === "review";
    return true;
  });

  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Auditoria</h1>
      <p className="mt-2 text-sm text-slate-600">Plano de implantação da SSD</p>
      {unavailable ? <p role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">Não foi possível carregar a Auditoria. Confira a liberação do usuário no Supabase ou tente novamente.</p> : <>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Próxima entrega", next?.title ?? "—"],
            ["Prazo", next ? dateLabel(next.due_on) : "—"],
            ["Bloqueios", items.filter((item) => item.status === "blocked").length],
            ["Itens validados", items.filter((item) => item.status === "done").length + " de " + items.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#DFE7F7] bg-white p-4">
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="mt-2 font-semibold text-[#0B1020]">{value}</dd>
            </div>
          ))}
        </dl>
        <nav aria-label="Filtros da Auditoria" className="mt-8 flex flex-wrap gap-2">
          {filters.map(({ key, label }) => (
            <Link key={key} href={key === "todos" ? "/torre/auditoria" : "/torre/auditoria?filtro=" + key}
              aria-current={current === key ? "page" : undefined}
              className={current === key
                ? "rounded-full bg-[#002198] px-4 py-2 text-sm font-semibold text-white"
                : "rounded-full border border-[#DFE7F7] bg-white px-4 py-2 text-sm font-semibold text-[#002198] hover:bg-[#EAF1FF]"}>
              {label}
            </Link>
          ))}
        </nav>
        <ul className="mt-4 space-y-3">
          {visible.map((item) => (
            <li key={item.id}>
              <Link href={"/torre/auditoria/" + item.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#DFE7F7] bg-white p-4 hover:border-[#0B5FFF] focus-visible:outline-2 focus-visible:outline-[#0B5FFF] sm:p-5">
                <div className="min-w-0 flex-1 basis-48">
                  <h2 className="font-semibold text-[#0B1020]">{item.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{item.owner} · {item.checked.length}/{item.checklist.length} no checklist</p>
                </div>
                <span className="text-sm font-medium text-slate-700">{dateLabel(item.due_on)}</span>
                <span className="rounded-full bg-[#EAF1FF] px-3 py-1 text-xs font-semibold text-[#002198]">{statuses[item.status]}</span>
                {item.status !== "done" && item.due_on < now && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Prazo vencido</span>}
                <ArrowRight size={17} className="text-[#002198]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        {!visible.length && <p className="mt-5 text-sm text-slate-600">{items.length ? "Nenhuma entrega neste filtro." : "Nenhuma entrega disponível. Confira a liberação do usuário no Supabase."}</p>}
      </>}
    </section>
  );
}
