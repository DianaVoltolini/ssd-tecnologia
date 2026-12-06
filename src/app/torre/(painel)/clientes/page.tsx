import Link from "next/link";
import { Laptop, Mail, MessageCircle, Plus, Search, UserRound } from "lucide-react";
import { requireTorreAdmin, torreServerClient } from "@/src/lib/torre/server";
import { formatPhone, type Client } from "@/src/lib/torre/clientes";

const root = "/torre/clientes";
const contactLink = "relative z-10 inline-flex min-w-0 items-center gap-1.5 text-[#002198] underline-offset-2 hover:underline";
type ListedClient = Pick<Client, "id" | "name" | "kind" | "city" | "uf" | "active" | "contact" | "email" | "phone"> & {
  equipment_count: number;
};

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  await requireTorreAdmin();
  const { q, pagina } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 120) : "";
  const page = typeof pagina === "string" && /^\d{1,5}$/.test(pagina) ? Math.min(10000, Math.max(0, Number(pagina) - 1)) : 0;
  const db = await torreServerClient();
  const { data, error } = await db!.rpc("ssd_list_clients", { term, page_index: page });
  const clients = (data ?? []) as ListedClient[];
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
              <li key={client.id} className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-[#DFE7F7] bg-white px-4 py-3 hover:border-[#0B5FFF] focus-within:border-[#0B5FFF]">
                <div className="min-w-0 flex-1 basis-full sm:basis-0">
                  <Link href={root + "/" + client.id}
                    className="break-words font-semibold after:absolute after:inset-0 after:rounded-xl focus-visible:outline-2 focus-visible:outline-[#0B5FFF]">
                    {client.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600">{client.kind === "pj" ? "Pessoa jurídica" : "Pessoa física"}{[client.city, client.uf].some(Boolean) && " · " + [client.city, client.uf].filter(Boolean).join("/")}</p>
                  {(client.contact || client.email || client.phone) && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-700">
                      {client.contact && <span className="inline-flex min-w-0 items-center gap-1.5">
                        <UserRound size={15} className="shrink-0" aria-hidden="true" />
                        <span className="sr-only">Contato responsável:</span>
                        <span className="break-all">{client.contact}</span>
                      </span>}
                      {client.email && <a className={contactLink} href={"mailto:" + encodeURIComponent(client.email).replace("%40", "@")}>
                        <Mail size={15} className="shrink-0" aria-hidden="true" />
                        <span className="break-all">{client.email}</span>
                      </a>}
                      {client.phone && <a className={contactLink} href={"https://wa.me/55" + client.phone} target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={15} className="shrink-0" aria-hidden="true" />
                        <span className="sr-only">WhatsApp:</span> {formatPhone(client.phone)}
                      </a>}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={root + "/" + client.id + "#equipment-title"}
                    className="relative z-10 inline-flex items-center gap-2 rounded-lg border border-[#DFE7F7] bg-[#F5F8FF] px-3 py-2 text-xs font-semibold text-[#002198] hover:border-[#0B5FFF]">
                    <Laptop size={16} aria-hidden="true" />
                    {client.equipment_count} {client.equipment_count === 1 ? "equipamento" : "equipamentos"}
                  </Link>
                  <span className="shrink-0 rounded-full bg-[#EAF1FF] px-3 py-1 text-xs font-semibold text-[#002198]">{client.active ? "Ativo" : "Inativo"}</span>
                </div>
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
