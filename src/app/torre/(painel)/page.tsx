import Link from "next/link";
import { readAudit } from "@/src/lib/torre/audit";
import { dateLabel, nextDelivery } from "@/src/lib/torre/audit-types";

export default async function TorrePage() {
  const { items, unavailable } = await readAudit();
  const next = nextDelivery(items);
  const blocked = items.filter((item) => item.status === "blocked").length;

  return (
    <section>
      <p className="text-sm font-semibold text-[#002198]">Visão Geral</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Torre de Controle</h1>
      <div className="mt-7 max-w-2xl rounded-2xl border border-[#DFE7F7] bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Implantação da SSD</h2>
        {unavailable ? <p className="mt-3 text-sm text-slate-600">Não foi possível carregar o plano agora.</p> : (
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {next ? <>Próxima entrega: <strong>{next.title}</strong>, até {dateLabel(next.due_on)}.</> : "Nenhuma entrega disponível para iniciar."}
            {blocked > 0 && <> {blocked} {blocked === 1 ? "entrega bloqueada" : "entregas bloqueadas"}.</>}
          </p>
        )}
        <Link href="/torre/auditoria" className="mt-5 inline-flex rounded-xl bg-[#002198] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0645C1]">Abrir Auditoria</Link>
      </div>
    </section>
  );
}
