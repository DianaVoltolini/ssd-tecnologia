import type { ClientField, LookupResult } from "./clientes";

type CompanyData = Partial<Record<ClientField, string>>;

export function publicText(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 255) : "";
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

function addressStreet(type: unknown, name: unknown) {
  return [publicText(type), publicText(name)].filter(Boolean).join(" ").slice(0, 255);
}

function fromMinhaReceita(data: Record<string, unknown>): CompanyData {
  return {
    name: publicText(data.razao_social), trade_name: publicText(data.nome_fantasia),
    phone: publicText(data.ddd_telefone_1) || publicText(data.ddd_telefone_2), email: publicText(data.email),
    cep: typeof data.cep === "number" ? String(data.cep).padStart(8, "0") : publicText(data.cep),
    street: addressStreet(data.descricao_tipo_de_logradouro, data.logradouro),
    number: publicText(data.numero), complement: publicText(data.complemento), district: publicText(data.bairro),
    city: publicText(data.municipio), uf: publicText(data.uf),
  };
}

function fromCnpjWs(data: Record<string, unknown>): CompanyData {
  const location = record(data.estabelecimento);
  const phone = publicText(location.telefone1);
  const fallbackPhone = publicText(location.telefone2);
  return {
    name: publicText(data.razao_social), trade_name: publicText(location.nome_fantasia),
    phone: phone ? publicText(location.ddd1) + phone : fallbackPhone ? publicText(location.ddd2) + fallbackPhone : "",
    email: publicText(location.email), cep: publicText(location.cep),
    street: addressStreet(location.tipo_logradouro, location.logradouro),
    number: publicText(location.numero), complement: publicText(location.complemento), district: publicText(location.bairro),
    city: publicText(record(location.cidade).nome), uf: publicText(record(location.estado).sigla),
  };
}

const providers = [
  { base: "https://minhareceita.org/", map: fromMinhaReceita },
  { base: "https://publica.cnpj.ws/cnpj/", map: fromCnpjWs },
];

export async function lookupCompany(cnpj: string): Promise<LookupResult> {
  let notFound = 0;
  for (const { base, map } of providers) {
    try {
      const response = await fetch(base + encodeURIComponent(cnpj), {
        cache: "no-store", signal: AbortSignal.timeout(4500),
      });
      if (response.status === 404) notFound++;
      if (!response.ok) continue;
      const values = map(record(await response.json()));
      if (values.name) return { values };
    } catch {
      // A failed request or an invalid response lets the next provider answer.
    }
  }
  return { error: notFound === providers.length
    ? "CNPJ não localizado nas fontes consultadas. Você pode preencher os dados manualmente."
    : "Consulta de CNPJ temporariamente indisponível. Tente novamente ou preencha os dados manualmente." };
}
