import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireTorreAdmin, torreServerClient } from "@/src/lib/torre/server";
import type { Client } from "@/src/lib/torre/clientes";

const root = "/torre/clientes";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  await requireTorreAdmin();
  const { q, pagina } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.min(10000, Math.max(0, Number(pagina) - 1)) : 0;
  const db = await torreServerClient();
  const { data, error } = await db!.rpc("ssd_find_clients", { term, page_index: page });
  const clients = (data ?? []) as Pick<Client, "id" | "name" | "kind" | "city" | "uf" | "active">[];
  const pageLink = (index: number) => root + "?" + new URLSearchParams({ q: term, pagina: String(index + 1) });

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Clientes</h1>
          <p className="mt-2 text-sm text-slate-600">Cadastre clientes e mantenha os equipamentos vinculados à ficha de cada um.</p>
        </div>
        <Link href={root + "/novo"} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#002198] px-4 py-2.5 text-sm font-semibold text-white! hover:bg-[#0645C1]">
          <Plus size={18} aria-hidden="true" /> Novo cliente
        </Link>
      </div>
      <form action={root} className="mt-6 flex max-w-2xl gap-2">
        <label htmlFor="client-search" className="sr-only">Buscar cliente ou equipamento</label>
        <input id="client-search" name="q" type="search" defaultValue={term} maxLength={120}
          placeholder="Nome do cliente ou equipamento" className="min-w-0 flex-1 rounded-xl border border-[#DFE7F7] bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#0B5FFF]" />
        <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#DFE7F7] bg-white px-3 text-sm font-semibold text-[#002198]">
          <Search size={16} aria-hidden="true" /> Buscar
        </button>
      </form>
      {error ? <p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Não foi possível carregar os clientes. Tente novamente.</p> : (
        <>
          {clients.length ? <ul className="mt-5 space-y-2">
            {clients.slice(0, 30).map((client) => (
              <li key={client.id}>
                <Link href={root + "/" + client.id} className="flex items-center justify-between gap-4 rounded-xl border border-[#DFE7F7] bg-white px-4 py-3 hover:border-[#0B5FFF] focus-visible:outline-2 focus-visible:outline-[#0B5FFF]">
                  <div className="min-w-0 break-words">
                    <p className="font-semibold">{client.name}</p>
                    <p className="mt-1 text-sm text-slate-600">{client.kind === "pj" ? "Pessoa jurídica" : "Pessoa física"}{[client.city, client.uf].some(Boolean) && " · " + [client.city, client.uf].filter(Boolean).join("/")}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#EAF1FF] px-3 py-1 text-xs font-semibold text-[#002198]">{client.active ? "Ativo" : "Inativo"}</span>
                </Link>
              </li>
            ))}
          </ul> : <p className="mt-6 rounded-xl border border-[#DFE7F7] bg-white p-4 text-sm text-slate-600">{term ? "Nenhum cliente ou equipamento encontrado." : "Nenhum cliente cadastrado nesta página."}</p>}
          {(page > 0 || clients.length > 30) && <nav aria-label="Páginas de clientes" className="mt-5 flex items-center gap-4 text-sm font-semibold text-[#002198]">
            {page > 0 && <Link href={pageLink(page - 1)}>Anterior</Link>}
            {clients.length > 30 && page < 10000 && <Link href={pageLink(page + 1)}>Próxima</Link>}
          </nav>}
        </>
      )}
    </section>
  );
}
