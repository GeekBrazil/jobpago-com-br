import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Pool } from "pg";

const ACC_SRC = "ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ";
const ACC_DST = "AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn";
const TRANS_MAP: Record<string, string> = Object.fromEntries(
  ACC_SRC.split("").map((c, i) => [c, ACC_DST[i]])
);

export function normPy(s: string | null | undefined): string {
  return (s || "")
    .replace(/[ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ]/g, (c) => TRANS_MAP[c] || c)
    .toLowerCase()
    .trim();
}

export function normSql(col: string): string {
  return `lower(translate(coalesce(${col}, ''), '${ACC_SRC}', '${ACC_DST}'))`;
}

export function limparMei(s: string | null | undefined): string {
  return (s || "").trim().replace(/^\d{2}\.\d{3}\.\d{3}\s+/, "");
}

export function parseGoogleCoords(text: string | null | undefined): [number, number] | null {
  if (!text) return null;
  const s = String(text).trim();
  const pats = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /[?&](?:q|ll|center)=(-?\d+\.\d+)[,\s]+(-?\d+\.\d+)/,
    /(-?\d{1,2}\.\d{4,})[,\s]+(-?\d{1,3}\.\d{4,})/,
  ];
  for (const pat of pats) {
    const m = s.match(pat);
    if (m) {
      const la = parseFloat(m[1]);
      const lo = parseFloat(m[2]);
      if (la >= -35 && la <= 6 && lo >= -75 && lo <= -30) {
        return [Math.round(la * 1e6) / 1e6, Math.round(lo * 1e6) / 1e6];
      }
    }
  }
  return null;
}

let pool: Pool | null = null;
export function getCnpjPool(): Pool {
  if (pool) return pool;
  let url = process.env.CNPJ_DATABASE_URL?.trim();
  if (!url && process.env.NODE_ENV !== "production") {
    const p = path.join(os.homedir(), ".config/central-prospeccao/cnpj_url");
    if (fs.existsSync(p)) url = fs.readFileSync(p, "utf8").trim();
  }
  if (!url) throw new Error("CNPJ_DATABASE_URL não configurada.");
  pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 8000, statement_timeout: 15000 });
  return pool;
}

export function loadMunicipiosIndex(): Record<string, { n: string; u: string; lat: number; lon: number; bb: number[] }> {
  const p = path.join(process.cwd(), "public/mapa-assets/data/municipios_br.json");
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

export function maskPhone(tel: string): string {
  const s = (tel || "").trim();
  if (!s) return "";
  return s.length > 4 ? `••••-${s.slice(-4)}` : "••••";
}

export function redactItem<T extends Record<string, unknown>>(item: T, liberar: boolean): T {
  if (liberar) return item;
  const soc = Array.isArray(item.socios) ? item.socios : [];
  const tel = String(item.telefone || "");
  return {
    ...item,
    socios: [],
    socios_count: soc.length,
    telefone: "",
    telefone_mask: maskPhone(tel),
    tem_telefone: Boolean(tel),
    email: "",
    restrito: true,
  };
}

