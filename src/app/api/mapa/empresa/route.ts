import { NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";
import { getCnpjPool, limparMei, redactItem } from "@/lib/mapaCnpj";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const cid = String(body.cnpj || body.id || "").replace(/\D/g, "");
    if (cid.length < 8) {
      return NextResponse.json({ ok: false, erro: "ID/CNPJ inválido." }, { status: 400 });
    }
    const pool = getCnpjPool();
    const isFull = cid.length === 14;
    const cond = isFull ? "e.cnpj = $1" : "e.cnpj >= $1 AND e.cnpj <= $2";
    const qParams = isFull ? [cid] : [cid.padEnd(14, "0"), cid.padEnd(14, "9")];

    const { rows } = await pool.query(
      `SELECT e.cnpj, e.nome_fantasia, e.razao_social, e.cnae_principal,
              coalesce(c.descricao, e.cnae_descricao) AS cnae_desc,
              e.logradouro, e.numero, e.complemento, e.bairro, e.cep, e.municipio, e.uf,
              e.telefone, e.email, e.latitude, e.longitude, e.capital_social, e.data_abertura,
              coalesce(nj.descricao, e.natureza_juridica) AS natureza
       FROM empresas e
       LEFT JOIN cnaes c ON c.codigo = e.cnae_principal
       LEFT JOIN naturezas nj ON nj.codigo = e.natureza_juridica
       WHERE ${cond} LIMIT 1`,
      qParams
    );
    if (!rows.length) {
      return NextResponse.json({ ok: false, erro: "Empresa não encontrada." }, { status: 404 });
    }
    const r = rows[0];
    const sRes = await pool.query(
      "SELECT nome_socio, qualificacao, data_entrada_sociedade, faixa_etaria FROM socios WHERE cnpj = $1 ORDER BY id",
      [r.cnpj]
    );
    const socios = sRes.rows.map((s) => ({
      nome: s.nome_socio || "",
      qual: s.qualificacao || "",
      entrada: s.data_entrada_sociedade ? new Date(s.data_entrada_sociedade).toISOString().slice(0, 10) : "",
      faixa: s.faixa_etaria || "",
    }));

    const liberar = autorizadoAdmin(req);
    return NextResponse.json({
      ok: true,
      item: redactItem({
        cnpj: r.cnpj,
        id: r.cnpj.slice(0, 12),
        n: limparMei(r.nome_fantasia || r.razao_social),
        fantasia: (r.nome_fantasia || "").trim(),
        razao: (r.razao_social || "").trim(),
        cnae: r.cnae_principal || "",
        cnae_desc: r.cnae_desc || "",
        logradouro: r.logradouro || "",
        numero: r.numero || "",
        complemento: r.complemento || "",
        bairro: r.bairro || "",
        cep: r.cep || "",
        m: r.municipio || "",
        uf: r.uf || "",
        telefone: r.telefone || "",
        email: r.email || "",
        lat: r.latitude != null ? Math.round(Number(r.latitude) * 1e6) / 1e6 : null,
        lon: r.longitude != null ? Math.round(Number(r.longitude) * 1e6) / 1e6 : null,
        capital: r.capital_social != null ? Number(r.capital_social) : null,
        abertura: r.data_abertura ? new Date(r.data_abertura).toISOString().slice(0, 10) : "",
        natureza: r.natureza || "",
        socios,
      }, liberar),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erro ao carregar ficha";
    return NextResponse.json({ ok: false, erro: msg }, { status: 500 });
  }
}

