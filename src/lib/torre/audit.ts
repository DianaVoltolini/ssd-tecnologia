import { requireTorreAdmin, torreServerClient } from "./server";
import type { AuditEntry } from "./audit-types";

export async function readAudit() {
  await requireTorreAdmin();
  const client = await torreServerClient();
  const result = await client!.from("ssd_audit_items").select("*").order("position");
  return {
    items: (result.data ?? []) as AuditEntry[],
    unavailable: Boolean(result.error),
  };
}
