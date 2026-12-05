"use server";

import { redirect } from "next/navigation";
import { isTorreAdmin } from "@/src/lib/torre/auth";
import { safeTorreDestination } from "@/src/lib/torre/destination";
import { torreServerClient } from "@/src/lib/torre/server";

export async function signIn(_: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = form.get("password");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      typeof password !== "string" || !password || password.length > 1024) {
    return "Confira o e-mail e a senha.";
  }

  const client = await torreServerClient(true);
  if (!client) return "O acesso administrativo ainda não está configurado.";

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error?.status === 429) return "Muitas tentativas. Aguarde antes de tentar novamente.";
  if (error && (error.status ?? 0) >= 500) return "O acesso está temporariamente indisponível.";
  if (error || !isTorreAdmin(data.user)) {
    if (data.session) await client.auth.signOut({ scope: "local" });
    return "Não foi possível entrar. Confira seu e-mail e sua senha.";
  }

  redirect(safeTorreDestination(form.get("proximo")));
}

export async function signOut() {
  const client = await torreServerClient(true);
  if (client) await client.auth.signOut({ scope: "local" });

  // Encerra o acesso deste navegador mesmo se o serviço externo estiver indisponível.
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  for (const { name } of jar.getAll()) {
    if (/^ssd-torre-auth(?:\.\d+)?$/.test(name)) {
      jar.set(name, "", { path: "/torre", maxAge: 0, httpOnly: true, sameSite: "lax",
        secure: process.env.NODE_ENV === "production" });
    }
  }
  redirect("/torre/login");
}
