"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTorreAdmin, torreServerClient } from "@/src/lib/torre/server";
import { clientFields, cnpjChars, digits, validDocument, type ClientField, type LookupResult } from "@/src/lib/torre/clientes";

const root = "/torre/clientes";
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const value = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export async function saveClient(id: string | null, _: string, form: FormData) {
  await requireTorreAdmin();
  const db = await torreServerClient(true);
  const kind = value(form, "kind");
  if ((kind !== "pf" && kind !== "pj") || (id && !uuid.test(id))) return "Cadastro inválido.";
  const raw = value(form, "document");
  const document = kind === "pf" ? digits(raw) : cnpjChars(raw);
  if (raw && !validDocument(document, kind)) return "Confira o " + (kind === "pf" ? "CPF." : "CNPJ.");

  const fields = Object.fromEntries(clientFields.map((name) => [name, value(form, name)])) as Record<ClientField, string>;
  fields.cep = digits(fields.cep);
  fields.phone = digits(fields.phone);
  fields.uf = fields.uf.toUpperCase();
  if (!fields.name || clientFields.some((key) => fields[key].length > (key === "notes" ? 2000 : 255))) {
    return "Preencha o nome e confira o tamanho dos campos.";
  }
  if ((fields.cep && fields.cep.length !== 8) || (fields.phone && !/^\d{10,11}$/.test(fields.phone)) ||
      (fields.uf && !/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(fields.uf))) {
    return "Confira o CEP, o telefone com DDD e a UF.";
  }
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return "Confira o e-mail.";
  if (kind === "pf") fields.trade_name = "";
  const payload = { ...fields, kind, document: document || null, active: value(form, "active") !== "false" };
  const table = db!.from("ssd_clients");
  const query = id ? table.update(payload).eq("id", id) : table.insert(payload);
  const { data, error } = await query.select("id").maybeSingle();
  if (error?.code === "23505") return "Já existe um cliente com este documento.";
  if (error || !data) return "Não foi possível salvar o cliente. Confira os dados e tente novamente.";
  revalidatePath(root);
  revalidatePath(root + "/" + data.id);
  redirect(root + "/" + data.id + "?salvo=cliente");
}

export async function saveEquipment(clientId: string, id: string | null, _: string, form: FormData) {
  await requireTorreAdmin();
  if (!uuid.test(clientId) || (id && !uuid.test(id))) return "Cadastro inválido.";
  const db = await torreServerClient(true);
  const payload = {
    name: value(form, "name"), responsible: value(form, "responsible"), department: value(form, "department"),
    active: value(form, "active") !== "false",
  };
  if ([payload.name, payload.responsible, payload.department].some((field) => !field || field.length > 160)) {
    return "Preencha equipamento, responsável e setor.";
  }
  const table = db!.from("ssd_equipment");
  const query = id ? table.update(payload).eq("id", id).eq("client_id", clientId)
    : table.insert({ ...payload, client_id: clientId });
  const { data, error } = await query.select("id").maybeSingle();
  if (error || !data) return "Não foi possível salvar o equipamento. Tente novamente.";
  revalidatePath(root);
  revalidatePath(root + "/" + clientId);
  redirect(root + "/" + clientId + "?salvo=equipamento");
}

function publicText(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 255) : "";
}

export async function lookupAddress(type: "cep" | "cnpj", input: string): Promise<LookupResult> {
  await requireTorreAdmin();
  if (typeof input !== "string" || input.length > 30) return { error: "Confira os dados da consulta." };
  const cnpj = type === "cnpj";
  const key = cnpj ? cnpjChars(input) : digits(input);
  if ((cnpj && !validDocument(key, "pj")) || (!cnpj && key.length !== 8)) {
    return { error: cnpj ? "Confira o CNPJ." : "Informe um CEP com oito dígitos." };
  }
  const url = cnpj ? "https://brasilapi.com.br/api/cnpj/v1/" + key : "https://viacep.com.br/ws/" + key + "/json/";
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6500) });
    if (response.status === 404) return { error: "Cadastro não encontrado. Você pode preencher os dados manualmente." };
    if (!response.ok) return { error: "Consulta indisponível. Você pode preencher os dados manualmente." };
    const data = await response.json();
    if (!data || data.erro || (cnpj && !publicText(data.razao_social))) {
      return { error: "Cadastro não encontrado. Você pode preencher os dados manualmente." };
    }
    if (cnpj) {
      return { values: {
        name: publicText(data.razao_social), trade_name: publicText(data.nome_fantasia),
        phone: publicText(data.ddd_telefone_1), email: publicText(data.email),
        cep: typeof data.cep === "number" ? String(data.cep).padStart(8, "0") : publicText(data.cep),
        street: [publicText(data.descricao_tipo_de_logradouro), publicText(data.logradouro)].filter(Boolean).join(" ").slice(0,255),
        number: publicText(data.numero), complement: publicText(data.complemento),
        district: publicText(data.bairro), city: publicText(data.municipio), uf: publicText(data.uf),
      } };
    }
    return { values: {
      street: publicText(data.logradouro), district: publicText(data.bairro),
      city: publicText(data.localidade), uf: publicText(data.uf),
    } };
  } catch {
    return { error: "Consulta indisponível. Você pode preencher os dados manualmente." };
  }
}
