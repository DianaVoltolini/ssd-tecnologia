import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createTorreClient, verifiedTorreAdmin } from "./auth";

export async function torreServerClient(writable = false) {
  const jar = await cookies();
  return createTorreClient({
    getAll: () => jar.getAll(),
    setAll: writable ? (items) => {
      for (const { name, value, options } of items) jar.set(name, value, options);
    } : undefined,
  });
}

export async function requireTorreAdmin() {
  const admin = await verifiedTorreAdmin(await torreServerClient());
  if (!admin) redirect("/torre/login");
  return admin;
}
