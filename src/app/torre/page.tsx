import Image from "next/image";
import { LogOut } from "lucide-react";
import { requireTorreAdmin } from "@/src/lib/torre/server";
import { signOut } from "./actions";

export default async function TorrePage() {
  await requireTorreAdmin();

  return (
    <main className="min-h-svh bg-[#F8FBFF]">
      <header className="bg-[#050e23] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Image src="/images/ssd-torre-logo.webp" width={1672} height={941} alt="SSD Tecnologia"
            className="h-auto w-40 rounded-lg" />
          <form action={signOut}>
            <button className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#21B6FF]">
              <LogOut size={16} aria-hidden="true" /> Sair
            </button>
          </form>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="text-sm font-semibold text-[#002198]">Área do administrador</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Torre de Controle</h1>
      </section>
    </main>
  );
}
