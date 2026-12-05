import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { torreConfigured } from "@/src/lib/torre/auth";
import { safeTorreDestination } from "@/src/lib/torre/destination";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export default async function TorreLogin({
  searchParams,
}: {
  searchParams: Promise<{ proximo?: string | string[] }>;
}) {
  const { proximo } = await searchParams;

  return (
    <main className="min-h-svh bg-[#F8FBFF] lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
      <aside aria-label="SSD Tecnologia" className="flex flex-col justify-between gap-6 bg-[#050e23] px-6 py-3 text-white sm:px-10 lg:px-14 lg:py-9 xl:px-20">
        <Link href="/" className="w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-[#21B6FF]">
          <Image src="/images/ssd-torre-logo.webp" alt="SSD Tecnologia" width={1672} height={941}
            className="h-auto w-48 rounded-lg sm:w-56 lg:w-68" preload />
        </Link>
        <div className="mb-12 hidden max-w-lg lg:block">
          <div className="mb-7 h-1 w-14 rounded-full bg-[#21B6FF]" aria-hidden="true" />
          <h2 className="text-5xl leading-tight font-semibold tracking-tight xl:text-6xl">Torre de Controle</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-blue-100">Ambiente interno da SSD Tecnologia.</p>
        </div>
        <div className="hidden h-px bg-white/15 lg:block" aria-hidden="true" />
      </aside>

      <section className="flex min-w-0 flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-[510px]">
          <div className="rounded-3xl border border-[#DFE7F7] bg-white p-5 shadow-[0_16px_50px_-30px_#0b2e7850] sm:p-10">
            <p className="text-sm font-semibold tracking-wide text-[#002198]">Área do administrador</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#0B1020] sm:text-4xl">Entre na sua conta</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">Use seu e-mail e senha para acessar a Torre de Controle.</p>
            <LoginForm next={safeTorreDestination(proximo)} configured={torreConfigured()} />
          </div>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded text-sm font-semibold text-[#002198] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B5FFF]">
            <ArrowLeft size={16} aria-hidden="true" /> Voltar para o site
          </Link>
        </div>
      </section>
    </main>
  );
}
