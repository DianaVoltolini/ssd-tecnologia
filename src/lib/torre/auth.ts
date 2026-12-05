import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function torreConfigured() {
  return Boolean(process.env.SSD_SUPABASE_URL && process.env.SSD_SUPABASE_PUBLISHABLE_KEY &&
    process.env.SSD_TORRE_ADMIN_IDS?.split(",").some((id) => uuid.test(id.trim())));
}

export function isTorreAdmin(user: User | null) {
  return Boolean(user && process.env.SSD_TORRE_ADMIN_IDS?.split(",").some(
    (id) => id.trim().toLowerCase() === user.id.toLowerCase(),
  ));
}

export function createTorreClient(cookies: CookieMethodsServer) {
  if (!torreConfigured()) return null;

  return createServerClient(
    process.env.SSD_SUPABASE_URL!,
    process.env.SSD_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies,
      cookieOptions: {
        name: "ssd-torre-auth",
        path: "/torre",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      },
    },
  );
}

export async function verifiedTorreAdmin(client: ReturnType<typeof createTorreClient>) {
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  return !error && isTorreAdmin(data.user) ? data.user : null;
}
