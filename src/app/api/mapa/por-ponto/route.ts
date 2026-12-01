import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";
import { getCnpjPool, limparMei, loadMunicipiosIndex, normPy, normSql, parseGoogleCoords, redactItem } from "@/lib/mapaCnpj";

function haversineM(la1: number, lo1: number, la2: number, lo2: number): number {
  const x = (la1 - la2) * 111000;
  const y = (lo1 - lo2) * 111000 * Math.cos((la1 * Math.PI) / 180);
  return Math.round(Math.hypot(x, y));
}

async function resolveUrl(raw: string): Promise<string> {
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs)\//i.test(raw)) {
    try {
      const r = await fetch(raw, { redirect: "follow", signal: AbortSignal.timeout(8000) });
      return r.url || raw;
    } catch {
      return raw;
    }
  }
  return raw;
}

function extractPlaceName(url: string): string {
  const m = url.match(/\/maps\/place\/([^/@?#]+)/);
  if (!m) return "";
  const nm = decodeURIComponent(m[1].replace(/\+/g, " ")).trim();
  return /^-?\d+\.\d+/.test(nm) ? "" : nm;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body.google_url || "").trim();
    const resolved = rawUrl ? await resolveUrl(rawUrl) : "";
    let la = body.lat != null ? Number(body.lat) : null;
    let lo = body.lon != null ? Number(body.lon) : null;
    if ((la == null || lo == null) && resolved) {
      const parsed = parseGoogleCoords(resolved) || parseGoogleCoords(rawUrl);
      if (parsed) [la, lo] = parsed;
    }
    if (la == null || lo == null || Number.isNaN(la) || Number.isNaN(lo)) {
      return NextResponse.json({ ok: false, erro: "Não foi possível extrair coordenadas desse link/texto do Google." }, { status: 400 });
    }
    la = Math.round(la * 1e6) / 1e6;
    lo = Math.round(lo * 1e6) / 1e6;
    const radiusM = Math.min(Math.max(Number(body.radius_m) || 400, 50), 5000);
    const ufHint = String(body.uf || "CE").trim().toUpperCase();
    const placeName = extractPlaceName(resolved);

    const idx = loadMunicipiosIndex();
    const candMuns = Object.values(idx).filter((v) => v.u === ufHint);
    const munsPerto = (candMuns.length ? candMuns : Object.values(idx))
      .sort((a, b) => haversineM(la!, lo!, a.lat, a.lon) - haversineM(la!, lo!, b.lat, b.lon))
      .slice(0, 2)
      .map((v) => v.n);

    const dlat = radiusM / 111000;
    const dlon = radiusM / (111000 * 0.9);
    const pool = getCnpjPool();
    const rows: Record<string, unknown>[] = [];
    for (const mn of munsPerto) {
      const res1 = await pool.query(
        `SELECT e.cnpj, e.nome_fantasia, e.razao_social, e.cnae_principal, e.cnae_descricao,
                e.logradouro, e.numero, e.complemento, e.bairro, e.cep, e.municipio, e.uf,
                e.telefone, e.email, e.latitude, e.longitude
         FROM empresas e WHERE e.situacao_cadastral = '02' AND e.uf = $1 AND e.municipio = $2
           AND e.latitude BETWEEN $3 AND $4 AND e.longitude BETWEEN $5 AND $6 LIMIT 100`,
        [ufHint, mn, la - dlat, la + dlat, lo - dlon, lo + dlon]
      );
      rows.push(...res1.rows);
    }

    const matchedIds = new Set<string>();
    if (placeName) {
      const toks = normPy(placeName).split(/\s+/).filter((t) => t.length > 2).slice(0, 3);
      if (toks.length) {
        const mrows: Record<string, unknown>[] = [];
        for (const mn of munsPerto) {
          const p: unknown[] = [ufHint, mn];
          const conds = toks.map((t) => {
            p.push(`%${t}%`);
            const idx_ = p.length;
            return `(${normSql("e.nome_fantasia")} LIKE $${idx_} OR ${normSql("e.razao_social")} LIKE $${idx_})`;
          });
          const res2 = await pool.query(
            `SELECT e.cnpj, e.nome_fantasia, e.razao_social, e.cnae_principal, e.cnae_descricao,
                    e.logradouro, e.numero, e.complemento, e.bairro, e.cep, e.municipio, e.uf,
                    e.telefone, e.email, e.latitude, e.longitude
             FROM empresas e WHERE e.situacao_cadastral = '02' AND e.uf = $1 AND e.municipio = $2 AND ${conds.join(" AND ")} LIMIT 15`,
            p
          );
          mrows.push(...res2.rows);
        }
        for (const mr of mrows) matchedIds.add(String(mr.cnpj).slice(0, 12));
        rows.unshift(...mrows);
      }
    }

    const byId = new Map<string, Record<string, unknown>>();
    const cnpjs: string[] = [];
    for (const r of rows) {
      const cnpj = String(r.cnpj);
      const cid = cnpj.slice(0, 12);
      if (byId.has(cid)) continue;
      cnpjs.push(cnpj);
      const laR = r.latitude != null ? Math.round(Number(r.latitude) * 1e6) / 1e6 : null;
      const loR = r.longitude != null ? Math.round(Number(r.longitude) * 1e6) / 1e6 : null;
      byId.set(cid, {
        cnpj, id: cid, n: limparMei(String(r.nome_fantasia || r.razao_social || "")),
        razao: String(r.razao_social || "").trim(), fantasia: String(r.nome_fantasia || "").trim(),
        cnae: String(r.cnae_principal || ""), cnae_desc: String(r.cnae_descricao || ""),
        logradouro: String(r.logradouro || ""), numero: String(r.numero || ""), complemento: String(r.complemento || ""),
        bairro: String(r.bairro || ""), cep: String(r.cep || ""), m: String(r.municipio || ""), uf: String(r.uf || ""),
        telefone: String(r.telefone || ""), email: String(r.email || ""),
        lat: laR, lon: loR, p: laR != null ? "e" : "c",
        dist_m: laR != null && loR != null ? haversineM(la, lo, laR, loR) : null,
        socios: [] as Array<{ nome: string; qual: string }>,
      });
    }

    if (cnpjs.length) {
      const sRes = await pool.query("SELECT cnpj, nome_socio, qualificacao FROM socios WHERE cnpj = ANY($1) ORDER BY id", [cnpjs]);
      for (const s of sRes.rows) {
        const item = byId.get(String(s.cnpj).slice(0, 12));
        if (item) (item.socios as Array<{ nome: string; qual: string }>).push({ nome: s.nome_socio || "", qual: s.qualificacao || "" });
      }
    }

    const ufPath = path.join(process.cwd(), `public/mapa-assets/data/uf/${ufHint}.json`);
    if (fs.existsSync(ufPath)) {
      for (const it of JSON.parse(fs.readFileSync(ufPath, "utf8"))) {
        if (it.lat == null) continue;
        const dM = haversineM(la, lo, it.lat, it.lon);
        if (dM <= radiusM && !byId.has(it.id)) {
          byId.set(it.id, { ...it, uf: ufHint, dist_m: dM });
        }
      }
    }

    const itens = [...byId.values()]
      .sort((a, b) => Number(matchedIds.has(String(b.id))) - Number(matchedIds.has(String(a.id))) || ((a.dist_m as number | null) ?? 1e9) - ((b.dist_m as number | null) ?? 1e9))
      .slice(0, 80);

    const liberar = autorizadoAdmin(req);
    return NextResponse.json({ ok: true, lat: la, lon: lo, place_name: placeName, radius_m: radiusM, total: itens.length, itens: itens.map((it) => redactItem(it, liberar)) });
  } catch (err: unknown) {
    return NextResponse.json({ ok: false, erro: err instanceof Error ? err.message : "Erro" }, { status: 500 });
  }
}
