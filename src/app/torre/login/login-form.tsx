"use client";

import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { signIn } from "../actions";

const fieldStyle = "h-13 w-full rounded-xl border border-[#DFE7F7] bg-white px-4 text-[#0B1020] outline-none transition focus:border-[#0B5FFF] focus:ring-2 focus:ring-[#0B5FFF]/20";

export default function LoginForm({ next, configured }: { next: string; configured: boolean }) {
  const [message, action, pending] = useActionState(signIn, "");
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="proximo" value={next} />
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required
          maxLength={254} placeholder="seu@email.com.br" className={fieldStyle} />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-semibold">Senha</label>
        <div className="relative">
          <input id="password" name="password" type={visible ? "text" : "password"}
            autoComplete="current-password" required maxLength={1024} className={fieldStyle + " pr-14"} />
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-slate-600 hover:bg-[#F8FBFF] focus-visible:outline-2 focus-visible:outline-[#0B5FFF]">
            {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {!configured && <p className="rounded-xl border border-[#DFE7F7] bg-[#F8FBFF] p-3 text-sm text-slate-700">O acesso administrativo ainda não está configurado.</p>}
      {message && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{message}</p>}
      <button type="submit" disabled={pending || !configured}
        className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#002198] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0047CD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5FFF] disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar na área do administrador"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </form>
  );
}
