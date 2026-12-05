"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTorreAdmin, torreServerClient } from "@/src/lib/torre/server";
import { statuses } from "@/src/lib/torre/audit-types";

export async function saveAudit(id: string, version: string, _: string, form: FormData) {
  await requireTorreAdmin();
  if (!/^[a-z-]{1,40}$/.test(id)) return "Entrega inválida.";
  const client = await torreServerClient(true);
  const result = await client!.from("ssd_audit_items").select("checklist,due_on").eq("id", id).maybeSingle();
  if (result.error || !result.data) return "Não foi possível carregar a entrega.";

  const previous = result.data;
  const value = (field: string) => String(form.get(field) ?? "").trim();
  const status = value("status");
  const owner = value("owner");
  const due_on = value("due_on");
  const blocker = value("blocker");
  const next_action = value("next_action");
  const review_on = value("review_on") || null;
  const evidence = value("evidence");
  const validated_by = value("validated_by");
  const change_reason = value("change_reason");
  const date = /^\d{4}-\d{2}-\d{2}$/;
  if (!Object.hasOwn(statuses, status) || !owner || owner.length > 120 ||
      !date.test(due_on) || (review_on && !date.test(review_on))) {
    return "Confira o responsável, o status e as datas.";
  }
  if (blocker.length > 1500 || next_action.length > 1500 || evidence.length > 2500 ||
      validated_by.length > 120 || change_reason.length > 500) return "Um dos campos excede o limite de texto.";

  const checked = [...new Set(form.getAll("checked").map(Number))].sort((a, b) => a - b);
  if (checked.some((number) => !Number.isInteger(number) || number < 1 || number > previous.checklist.length)) {
    return "Confira o checklist.";
  }
  if (due_on !== previous.due_on && !change_reason) return "Informe o motivo da alteração do prazo.";
  if (status === "blocked" && (!blocker || !next_action || !review_on)) {
    return "Para bloquear, informe o motivo, a próxima ação e a data de revisão.";
  }
  if (status === "done" && (checked.length !== previous.checklist.length || !evidence || !validated_by)) {
    return "Para concluir, marque todo o checklist e preencha a evidência e quem validou.";
  }

  const { data, error } = await client!.from("ssd_audit_items")
    .update({ owner, due_on, checked, status, blocker, next_action, review_on, evidence, validated_by, change_reason })
    .eq("id", id).eq("updated_at", version).select("id").maybeSingle();
  if (error?.code === "23514" && error.message.startsWith("Conclua primeiro")) return error.message;
  if (error) return "Não foi possível salvar. Confira os dados e tente novamente.";
  if (!data) return "A entrega foi alterada em outra sessão. Reabra a ficha antes de salvar.";
  revalidatePath("/torre");
  revalidatePath("/torre/auditoria");
  redirect("/torre/auditoria/" + id + "?salvo=1");
}
