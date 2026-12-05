"use client";

import { type ChangeEvent, useActionState, useState } from "react";
import { statuses, type AuditEntry } from "@/src/lib/torre/audit-types";
import { saveAudit } from "../actions";

const control = "mt-1 block w-full rounded-xl border border-[#DFE7F7] bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0B5FFF]";

export default function AuditForm({ item }: { item: AuditEntry }) {
  const [message, action, busy] = useActionState(saveAudit.bind(null, item.id, item.updated_at), "");
  const [due, setDue] = useState(item.due_on);
  const [status, setStatus] = useState(item.status);
  const [checked, setChecked] = useState(item.checked);
  const [fields, setFields] = useState({
    owner: item.owner,
    blocker: item.blocker,
    next_action: item.next_action,
    review_on: item.review_on ?? "",
    evidence: item.evidence,
    validated_by: item.validated_by,
    change_reason: "",
  });
  const onFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.currentTarget;
    setFields((current) => ({ ...current, [name]: value }));
  };

  return (
    <form action={action} className="space-y-6 rounded-2xl border border-[#DFE7F7] bg-white p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Responsável<input className={control} name="owner" maxLength={120} required value={fields.owner} onChange={onFieldChange} /></label>
        <label className="text-sm font-semibold">Prazo<input className={control} type="date" name="due_on" required value={due} onChange={(event) => setDue(event.target.value)} /></label>
        {due !== item.due_on && <label className="text-sm font-semibold sm:col-span-2">Motivo da alteração do prazo<input className={control} name="change_reason" value={fields.change_reason} onChange={onFieldChange} required maxLength={500} /></label>}
        <label className="text-sm font-semibold">Status<select className={control} name="status" value={status} onChange={(event) => setStatus(event.target.value as AuditEntry["status"])}>
          {Object.entries(statuses).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </div>

      <fieldset className="space-y-2 border-t border-[#DFE7F7] pt-4">
        <legend className="pr-2 font-semibold">Checklist de aceite</legend>
        {item.checklist.map((label, index) => (
          <label key={label} className="flex min-h-10 cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-sm hover:bg-[#F8FBFF]">
            <input className="mt-0.5 size-4 accent-[#002198]" type="checkbox" name="checked" value={index + 1} checked={checked.includes(index + 1)}
              onChange={(event) => {
                const isChecked = event.target.checked;
                setChecked((current) => isChecked ? [...current, index + 1] : current.filter((n) => n !== index + 1));
              }} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="grid gap-4 border-t border-[#DFE7F7] pt-4 sm:grid-cols-2">
        <legend className="pr-2 font-semibold">Bloqueios e revisão</legend>
        <label className="text-sm font-semibold sm:col-span-2">Motivo do bloqueio<textarea className={control} rows={2} name="blocker" maxLength={1500} required={status === "blocked"} value={fields.blocker} onChange={onFieldChange} /></label>
        <label className="text-sm font-semibold">Próxima ação<input className={control} name="next_action" maxLength={1500} required={status === "blocked"} value={fields.next_action} onChange={onFieldChange} /></label>
        <label className="text-sm font-semibold">Revisar em<input className={control} type="date" name="review_on" required={status === "blocked"} value={fields.review_on} onChange={onFieldChange} /></label>
      </fieldset>
      <fieldset className="grid gap-4 border-t border-[#DFE7F7] pt-4 sm:grid-cols-2">
        <legend className="pr-2 font-semibold">Evidência e validação</legend>
        <label className="text-sm font-semibold sm:col-span-2">Evidência<textarea className={control} rows={3} name="evidence" maxLength={2500} placeholder="Link do PR ou resultado do teste" required={status === "done"} value={fields.evidence} onChange={onFieldChange} /></label>
        <label className="text-sm font-semibold">Validado por<input className={control} name="validated_by" maxLength={120} required={status === "done"} value={fields.validated_by} onChange={onFieldChange} /></label>
      </fieldset>
      {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{message}</p>}
      <button disabled={busy} className="rounded-xl bg-[#002198] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0645C1] disabled:opacity-60">
        {busy ? "Salvando…" : "Salvar alterações"}
      </button>
    </form>
  );
}
