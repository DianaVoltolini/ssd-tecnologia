"use client";

import { useActionState, useRef, useState } from "react";
import { formatDocument, maskedField, digits, cnpjChars, clientFields, type Client, type ClientField, type ClientKind, type Equipment } from "@/src/lib/torre/clientes";
import { lookupAddress, saveClient, saveEquipment } from "./actions";

const input = "mt-1 min-h-11 w-full rounded-xl border border-[#DFE7F7] bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0B5FFF]";
const button = "min-h-11 rounded-xl bg-[#002198] px-4 py-2.5 text-sm font-semibold text-white! hover:bg-[#0645C1] disabled:opacity-60";
const panel = "rounded-2xl border border-[#DFE7F7] bg-white p-4 sm:p-6";

export function ClientForm({ client }: { client?: Client }) {
  const [message, action, saving] = useActionState(saveClient.bind(null, client?.id ?? null), "");
  const [kind, setKind] = useState<ClientKind>(client?.kind ?? "pj");
  const [document, setDocument] = useState(formatDocument(client?.document ?? "", kind));
  const [active, setActive] = useState(String(client?.active ?? true));
  const [fields, setFields] = useState(() => Object.fromEntries(clientFields.map((key) => [
    key, maskedField(key, client?.[key] ?? ""),
  ])) as Record<ClientField, string>);
  const [lookup, setLookup] = useState<{ phase: "idle" | "loading" | "done" | "error"; text: string; type?: "cep" | "cnpj" }>({ phase: "idle", text: "" });
  const version = useRef(0);

  function cancelLookup() {
    version.current++;
    setLookup({ phase: "idle", text: "" });
  }

  async function fetchFields(type: "cep" | "cnpj", key: string) {
    const request = ++version.current;
    const before = fields;
    setLookup({ type, phase: "loading", text: "Consultando…" });
    try {
      const result = await lookupAddress(type, key);
      if (version.current !== request) return;
      if (!result.values) {
        setLookup({ type, phase: "error", text: result.error ?? "Não foi possível consultar." });
        return;
      }
      const incoming = result.values;
      setFields((current) => {
        const next = { ...current };
        for (const field of clientFields) {
          const value = incoming[field];
          if (value && current[field] === before[field]) next[field] = maskedField(field, value);
        }
        return next;
      });
      setLookup({ type, phase: "done", text: "Dados preenchidos. Confira e edite se necessário." });
    } catch {
      if (version.current === request) setLookup({ type, phase: "error", text: "Consulta indisponível. Preencha os campos manualmente." });
    }
  }

  function updateField(key: ClientField, raw: string) {
    const value = maskedField(key, raw);
    if (key === "cep" && value !== fields.cep) {
      cancelLookup();
      setFields((current) => ({ ...current, cep: value, number: "", complement: "" }));
      if (digits(value).length === 8) void fetchFields("cep", value);
      return;
    }
    setFields((current) => ({ ...current, [key]: value }));
  }

  function field(label: string, key: ClientField, options: { type?: string; required?: boolean; autoComplete?: string } = {}) {
    return <label className="block min-w-0 text-sm font-semibold" htmlFor={"client-" + key}>{label}
      <input id={"client-" + key} className={input} name={key} value={fields[key]}
        onChange={(event) => updateField(key, event.target.value)}
        type={options.type ?? "text"} required={options.required}
        autoComplete={options.autoComplete} maxLength={255} />
    </label>;
  }

  function lookupMessage(type: "cep" | "cnpj") {
    if (lookup.type !== type || !lookup.text) return null;
    return <p role={lookup.phase === "error" ? "alert" : "status"}
      className="mt-2 text-sm text-slate-700">{lookup.text}</p>;
  }

  return (
    <form action={action} className={panel + " space-y-6"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Tipo de cliente
          <select name="kind" className={input} value={kind} onChange={(event) => {
            cancelLookup();
            setKind(event.target.value as ClientKind);
            setDocument("");
          }}>
            <option value="pj">Pessoa jurídica</option><option value="pf">Pessoa física</option>
          </select>
        </label>
        <div className="min-w-0">
          <label className="block text-sm font-semibold" htmlFor="client-document">{kind === "pj" ? "CNPJ" : "CPF"}</label>
          <div className="flex items-end gap-2">
            <input className={input + " min-w-0"} id="client-document" name="document" value={document}
              inputMode={kind === "pj" ? "text" : "numeric"} autoComplete="off" spellCheck={false}
              maxLength={kind === "pj" ? 18 : 14}
              onChange={(event) => {
                const formatted = formatDocument(event.target.value, kind);
                if (formatted === document) return;
                cancelLookup();
                setDocument(formatted);
                if (kind === "pj" && cnpjChars(formatted).length === 14) void fetchFields("cnpj", formatted);
              }} />
            {kind === "pj" && <button type="button" disabled={lookup.phase === "loading"} onClick={() => void fetchFields("cnpj", document)}
              className="min-h-11 shrink-0 rounded-xl border border-[#DFE7F7] px-3 text-sm font-semibold text-[#002198] disabled:opacity-60">Buscar CNPJ</button>}
          </div>
          {lookupMessage("cnpj")}
        </div>
        {field(kind === "pj" ? "Razão social" : "Nome completo", "name", { required: true, autoComplete: kind === "pj" ? "organization" : "name" })}
        {kind === "pj" && field("Nome fantasia", "trade_name")}
      </div>
      <fieldset className="grid gap-4 border-t border-[#DFE7F7] pt-4 sm:grid-cols-2">
        <legend className="pr-2 font-semibold">Endereço</legend>
        <div className="min-w-0">
          <label className="block text-sm font-semibold" htmlFor="cep">CEP</label>
          <div className="flex items-end gap-2">
            <input id="cep" name="cep" className={input + " min-w-0"} inputMode="numeric" autoComplete="postal-code" maxLength={9}
              value={fields.cep} onChange={(event) => updateField("cep", event.target.value)} />
            <button type="button" disabled={lookup.phase === "loading"} onClick={() => void fetchFields("cep", fields.cep)}
              className="min-h-11 shrink-0 rounded-xl border border-[#DFE7F7] px-3 text-sm font-semibold text-[#002198] disabled:opacity-60">Buscar CEP</button>
          </div>
          {lookupMessage("cep")}
        </div>
        {field("Logradouro", "street", { autoComplete: "address-line1" })}
        {field("Número", "number")}
        {field("Complemento", "complement", { autoComplete: "address-line2" })}
        {field("Bairro", "district")}
        {field("Cidade", "city", { autoComplete: "address-level2" })}
        {field("UF", "uf", { autoComplete: "address-level1" })}
      </fieldset>
      <fieldset className="grid gap-4 border-t border-[#DFE7F7] pt-4 sm:grid-cols-2">
        <legend className="pr-2 font-semibold">Contato</legend>
        {field("Telefone / WhatsApp", "phone", { type: "tel", autoComplete: "tel" })}
        {field("E-mail", "email", { type: "email", autoComplete: "email" })}
        {field("Contato responsável", "contact")}
      </fieldset>
      <div>
        <label htmlFor="client-notes" className="text-sm font-semibold">Observações</label>
        <textarea className={input} id="client-notes" name="notes" maxLength={2000} rows={3}
          value={fields.notes} onChange={(event) => updateField("notes", event.target.value)} />
      </div>
      <label className="block max-w-xs text-sm font-semibold">Situação
        <select name="active" className={input} value={active} onChange={(event) => setActive(event.target.value)}>
          <option value="true">Ativo</option><option value="false">Inativo</option>
        </select>
      </label>
      {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{message}</p>}
      <button className={button} disabled={saving || lookup.phase === "loading"}>{saving ? "Salvando…" : "Salvar cliente"}</button>
    </form>
  );
}

export function EquipmentForm({ clientId, equipment }: { clientId: string; equipment?: Equipment }) {
  const [message, action, saving] = useActionState(saveEquipment.bind(null, clientId, equipment?.id ?? null), "");
  const [values, setValues] = useState({
    name: equipment?.name ?? "", responsible: equipment?.responsible ?? "", department: equipment?.department ?? "",
    active: String(equipment?.active ?? true),
  });
  return (
    <form action={action} className="mt-4 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {([["name", "Equipamento"], ["responsible", "Responsável"], ["department", "Setor"]] as const).map(([name, label]) => (
          <label key={name} className="text-sm font-semibold">{label}
            <input name={name} className={input} maxLength={160} required value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })} />
          </label>
        ))}
        <label className="text-sm font-semibold">Situação
          <select name="active" className={input} value={values.active} onChange={(event) => setValues({ ...values, active: event.target.value })}>
            <option value="true">Ativo</option><option value="false">Inativo</option>
          </select>
        </label>
      </div>
      {message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{message}</p>}
      <button className={button} disabled={saving}>{saving ? "Salvando…" : "Salvar equipamento"}</button>
    </form>
  );
}
