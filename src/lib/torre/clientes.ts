export type ClientKind = "pf" | "pj";
export const clientFields = [
  "name", "trade_name", "contact", "email", "phone", "cep",
  "street", "district", "city", "uf", "number", "complement", "notes",
] as const;
export type ClientField = typeof clientFields[number];
export type Client = Record<ClientField, string> & {
  id: string; kind: ClientKind; document: string | null; active: boolean;
};
export type Equipment = {
  id: string; client_id: string; name: string; responsible: string; department: string; active: boolean;
};
export type LookupResult = { values?: Partial<Record<ClientField, string>>; error?: string };

export const digits = (value: string) => value.replace(/\D/g, "");
export const cnpjChars = (value: string) => {
  const clean = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return clean.slice(0, 12) + digits(clean.slice(12)).slice(0, 2);
};

function mask(value: string, sizes: number[], separators: string[]) {
  let start = 0;
  return sizes.map((size, i) => {
    const chunk = value.slice(start, start + size);
    start += size;
    return chunk ? (i ? separators[i - 1] : "") + chunk : "";
  }).join("");
}

export function formatDocument(value: string, kind: ClientKind) {
  return kind === "pj" ? mask(cnpjChars(value), [2, 3, 3, 4, 2], [".", ".", "/", "-"])
    : mask(digits(value), [3, 3, 3, 2], [".", ".", "-"]);
}
export const formatCep = (value: string) => mask(digits(value), [5, 3], ["-"]);
export function formatPhone(value: string) {
  const n = digits(value).slice(0, 11);
  if (!n) return "";
  if (n.length < 3) return "(" + n;
  return "(" + n.slice(0, 2) + ") " + mask(n.slice(2), [n.length === 11 ? 5 : 4, 4], ["-"]);
}
export function validDocument(value: string, kind: ClientKind) {
  if (kind === "pf") {
    if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
    const check = (start: number) => {
      const total = Array.from(value.slice(0, start)).reduce((sum, char, i) => sum + Number(char) * (start + 1 - i), 0);
      const rest = (total * 10) % 11;
      return rest === 10 ? 0 : rest;
    };
    return check(9) === Number(value[9]) && check(10) === Number(value[10]);
  }
  if (!/^[A-Z0-9]{12}\d{2}$/.test(value) || /^(\d)\1{13}$/.test(value)) return false;
  const check = (length: number) => {
    const total = Array.from(value.slice(0, length)).reduce((sum, char, i) =>
      sum + (char.charCodeAt(0) - 48) * (((length - 1 - i) % 8) + 2), 0);
    return total % 11 < 2 ? 0 : 11 - (total % 11);
  };
  return check(12) === Number(value[12]) && check(13) === Number(value[13]);
}

export function maskedField(field: ClientField, value: string) {
  if (field === "phone") return formatPhone(value);
  if (field === "cep") return formatCep(value);
  if (field === "uf") return value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 2);
  return value;
}
