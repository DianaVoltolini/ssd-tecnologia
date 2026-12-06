import Link from "next/link";
import { notFound } from "next/navigation";
import { requireTorreAdmin, torreServerClient } from "@/src/lib/torre/server";
import type { Client, Equipment } from "@/src/lib/torre/clientes";
import { ClientForm, EquipmentForm } from "../forms";

const root = "/torre/clientes";
const panel = "rounded-xl border border-[#DFE7F7] bg-white p-4 sm:p-5";

export default async function ClientPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ salvo?: string }>;
}) {
  await requireTorreAdmin();
  const [{ id }, { salvo }] = await Promise.all([params, searchParams]);
  const isNew = id === "novo";
  if (!isNew && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();

  const db = await torreServerClient();
  const [record, inventory] = isNew ? [null, null] : await Promise.all([
    db!.from("ssd_clients").select("*").eq("id", id).maybeSingle(),
    db!.from("ssd_equipment").select("id,client_id,name,responsible,department,active").eq("client_id", id).order("name"),
  ]);
  if (record?.error) return <p role="alert">Não foi possível carregar a ficha. Tente novamente.</p>;
  if (!isNew && !record?.data) notFound();

  const client = (record?.data ?? undefined) as Client | undefined;
  const equipment = (inventory?.data ?? []) as Equipment[];

  return (
    <section className="max-w-5xl">
      <Link href={root} className="text-sm font-semibold text-[#002198] hover:underline">← Voltar aos clientes</Link>
      <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight">{client?.name ?? "Novo cliente"}</h1>
      {salvo === "cliente" || salvo === "equipamento" ? (
        <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {salvo === "cliente" ? "Cliente salvo." : "Equipamento salvo."}
        </p>
      ) : null}
      <div className="mt-6"><ClientForm key={client?.id ?? "novo"} client={client} /></div>
      {client && <section className="mt-8" aria-labelledby="equipment-title">
        <h2 id="equipment-title" className="text-xl font-semibold">Equipamentos</h2>
        {inventory?.error ? <p role="alert" className="mt-3 text-sm text-amber-900">Não foi possível carregar os equipamentos.</p> : (
          <>
            <details key={"novo-" + equipment.length} className={panel + " mt-4"}>
              <summary className="cursor-pointer font-semibold text-[#002198]">Adicionar equipamento</summary>
              <EquipmentForm clientId={client.id} />
            </details>
            {equipment.length ? <ul className="mt-3 space-y-2">
              {equipment.map((item) => (
                <li key={item.id}>
                  <details className={panel}>
                    <summary className="cursor-pointer break-words font-semibold">{item.name} {!item.active && <span className="text-xs text-slate-600">(Inativo)</span>}</summary>
                    <p className="mt-2 break-words text-sm text-slate-600">{item.responsible} · {item.department}</p>
                    <EquipmentForm clientId={client.id} equipment={item} />
                  </details>
                </li>
              ))}
            </ul> : <p className="mt-4 text-sm text-slate-600">Nenhum equipamento vinculado.</p>}
          </>
        )}
      </section>}
    </section>
  );
}
