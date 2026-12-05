import Link from "next/link";
import { notFound } from "next/navigation";
import { readAudit } from "@/src/lib/torre/audit";
import { dateLabel, statuses } from "@/src/lib/torre/audit-types";
import AuditForm from "./form";

export default async function AuditDetail({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ salvo?: string }>;
}) {
  const [{ items, unavailable }, { id }, { salvo }] = await Promise.all([readAudit(), params, searchParams]);
  if (unavailable) return <p role="alert">Não foi possível carregar a entrega. Tente novamente.</p>;
  const item = items.find((entry) => entry.id === id);
  if (!item) notFound();
  const dependency = items.find((entry) => entry.id === item.depends_on);

  return (
    <section className="max-w-4xl">
      <Link href="/torre/auditoria" className="text-sm font-semibold text-[#002198] hover:underline">← Voltar à Auditoria</Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{item.title}</h1>
      <p className="mt-2 text-slate-600">{item.outcome}</p>
      {dependency && <p className="mt-3 text-sm text-slate-600">Depende de <Link href={"/torre/auditoria/" + dependency.id} className="font-semibold text-[#002198] underline">{dependency.title}</Link> ({statuses[dependency.status]})</p>}
      {item.validated_at && <p className="mt-2 text-sm text-slate-600">Validação registrada em {dateLabel(item.validated_at)}.</p>}
      {salvo === "1" && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Alterações salvas.</p>}
      <div className="mt-6"><AuditForm key={item.updated_at} item={item} /></div>
      <section className="mt-6 rounded-2xl border border-[#DFE7F7] bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Histórico de alterações</h2>
        {!item.history.length ? <p className="mt-3 text-sm text-slate-600">Nenhuma edição registrada.</p> : (
          <ul className="mt-3 divide-y divide-[#DFE7F7] break-words">
            {[...item.history].reverse().map((event) => (
              <li key={event.at} className="space-y-1 py-3 text-sm text-slate-700">
                <p className="font-semibold text-[#0B1020]">{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(event.at))}</p>
                <p>{event.from !== event.to ? statuses[event.from] + " → " + statuses[event.to] : "Ficha atualizada"}</p>
                {event.old_due !== event.new_due && <p>Prazo de {dateLabel(event.old_due)} para {dateLabel(event.new_due)}</p>}
                {event.reason && <p>{event.reason}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
