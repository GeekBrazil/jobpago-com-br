import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";
import { getCnpjPool, limparMei, loadMunicipiosIndex, normPy, normSql, redactItem } from "@/lib/mapaCnpj";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const uf = String(body.uf || "").trim().toUpperCase();
    const mun = String(body.municipio || "").trim();
    const q = normPy(body.q);
    const socio = normPy(body.socio);
    const cnpjQ = String(body.cnpj || "").replace(/\D/g, "");
    const limit = Math.min(Number(body.limit) || 80, 150);

    if (!q && !socio && !cnpjQ) {
      return NextResponse.json({ ok: false, erro: "Informe empresa, CNPJ, rua ou nome de sócio." }, { status: 400 });
    }

    const idx = loadMunicipiosIndex();
    const m2cod = new Map<string, string>();
    for (const [k, v] of Object.entries(idx)) {
      m2cod.set(`${v.u}|${normPy(v.n)}`, k);
    }

    const where = ["e.situacao_cadastral = '02'"];
    const params: unknown[] = [];
    const push = (val: unknown) => {
      params.push(val);
      return `$${params.length}`;
    };

    if (uf && uf !== "BR") where.push(`e.uf = ${push(uf)}`);
    if (mun) {
      const codM = uf && uf !== "BR" ? m2cod.get(`${uf}|${normPy(mun)}`) : undefined;
      if (codM) where.push(`e.municipio = ${push(idx[codM].n)}`);
      else where.push(`e.municipio ILIKE ${push(`%${mun}%`)}`);
    }
    if (cnpjQ) where.push(`e.cnpj LIKE ${push(`${cnpjQ}%`)}`);
    if (q) {
      for (const tok of q.split(/\s+/).filter(Boolean).slice(0, 5)) {
        const p = push(`%${tok}%`);
        where.push(
          `(${normSql("e.nome_fantasia")} LIKE ${p} OR ${normSql("e.razao_social")} LIKE ${p} OR ${normSql("e.logradouro")} LIKE ${p} OR ${normSql("e.bairro")} LIKE ${p} OR e.cnpj LIKE ${p})`
        );
      }
    }
    if (socio) {
      const stoks = socio.split(/\s+/).filter(Boolean).slice(0, 5);
      const conds = stoks.map((t) => `${normSql("s.nome_socio")} LIKE ${push(`%${t}%`)}`);
      where.push(`EXISTS (SELECT 1 FROM socios s WHERE s.cnpj = e.cnpj AND ${conds.join(" AND ")})`);
    }

    const pLim = push(limit);
    const sql = `
      SELECT e.cnpj, e.nome_fantasia, e.razao_social, e.cnae_principal, e.cnae_descricao,
             e.logradouro, e.numero, e.complemento, e.bairro, e.cep, e.municipio, e.uf,
             e.telefone, e.email, e.latitude, e.longitude
      FROM empresas e
      WHERE ${where.join(" AND ")}
      ORDER BY (e.latitude IS NOT NULL) DESC, e.nome_fantasia NULLS LAST, e.razao_social
      LIMIT ${pLim}
    `;

    const pool = getCnpjPool();
    const { rows } = await pool.query(sql, params);
    const cnpjs = rows.map((r) => r.cnpj);
    const sociosMap = new Map<string, Array<{ nome: string; qual: string }>>();
    if (cnpjs.length) {
      const sRes = await pool.query(
        "SELECT cnpj, nome_socio, qualificacao FROM socios WHERE cnpj = ANY($1) ORDER BY id",
        [cnpjs]
      );
      for (const s of sRes.rows) {
        const arr = sociosMap.get(s.cnpj) || [];
        arr.push({ nome: s.nome_socio || "", qual: s.qualificacao || "" });
        sociosMap.set(s.cnpj, arr);
      }
    }

    const geoLocal = new Map<string, { lat: number; lon: number; p: string }>();
    const ibges = new Set(rows.map((r) => m2cod.get(`${r.uf}|${normPy(r.municipio)}`)));
    for (const ib of ibges) {
      if (!ib) continue;
      const mp = path.join(process.cwd(), `public/mapa-assets/data/m/${ib}.json`);
      if (fs.existsSync(mp)) {
        const list = JSON.parse(fs.readFileSync(mp, "utf8"));
        for (const it of list) {
          if (it.lat != null) geoLocal.set(it.id, { lat: it.lat, lon: it.lon, p: it.p || "r" });
        }
      }
    }

    const itens = rows.map((r) => {
      const ibge = m2cod.get(`${r.uf}|${normPy(r.municipio)}`) || null;
      const gl = geoLocal.get(r.cnpj.slice(0, 12));
      const hasDb = r.latitude != null && r.longitude != null;
      return {
        cnpj: r.cnpj,
        id: r.cnpj.slice(0, 12),
        ibge,
        n: limparMei(r.nome_fantasia || r.razao_social),
        razao: (r.razao_social || "").trim(),
        fantasia: (r.nome_fantasia || "").trim(),
        cnae: r.cnae_principal || "",
        cnae_desc: r.cnae_descricao || "",
        logradouro: r.logradouro || "",
        numero: r.numero || "",
        complemento: r.complemento || "",
        bairro: r.bairro || "",
        cep: r.cep || "",
        m: r.municipio || "",
        uf: r.uf || "",
        telefone: r.telefone || "",
        email: r.email || "",
        lat: hasDb ? Math.round(Number(r.latitude) * 1e6) / 1e6 : (gl?.lat ?? null),
        lon: hasDb ? Math.round(Number(r.longitude) * 1e6) / 1e6 : (gl?.lon ?? null),
        p: hasDb ? "e" : (gl?.p ?? "c"),
        socios: sociosMap.get(r.cnpj) || [],
      };
    });

    const liberar = autorizadoAdmin(req);
    return NextResponse.json({ ok: true, total: itens.length, itens: itens.map((it) => redactItem(it, liberar)) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erro na busca";
    return NextResponse.json({ ok: false, erro: msg }, { status: 500 });
  }
}

