import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { requireTorreAdmin } from "@/src/lib/torre/server";
import { signOut } from "../actions";
import TorreNav from "./nav";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  await requireTorreAdmin();

  return (
    <div className="min-h-svh bg-[#F8FBFF] [--torre-topo:82px] sm:[--torre-topo:90px]">
      <header className="sticky top-0 z-30 bg-[#050e23] text-white">
        <div className="mx-auto flex h-[var(--torre-topo)] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/torre" aria-label="SSD Tecnologia — Visão Geral">
            <Image src="/images/ssd-torre-logo.webp" width={1672} height={941} alt="SSD Tecnologia" className="h-[var(--torre-topo)] w-36 rounded-lg object-contain sm:w-40" />
          </Link>
          <form action={signOut}>
            <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#21B6FF]">
              <LogOut size={16} aria-hidden="true" /> Sair
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] md:min-h-[calc(100svh-var(--torre-topo))] md:grid-cols-[220px_minmax(0,1fr)]">
        <TorreNav />
        <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
