import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";
import { getCnpjPool, loadMunicipiosIndex, normPy, parseGoogleCoords } from "@/lib/mapaCnpj";

export async function POST(req: Request) {
  if (!autorizadoAdmin(req)) {
    return NextResponse.json({ ok: false, erro: "Acesso administrativo necessário." }, { status: 403 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const cnpj = String(body.cnpj || "").replace(/\D/g, "");
    if (cnpj.length !== 14) {
      return NextResponse.json({ ok: false, erro: "CNPJ inválido (14 dígitos)." }, { status: 400 });
    }

    let la = body.lat != null ? Number(body.lat) : null;
    let lo = body.lon != null ? Number(body.lon) : null;
    if ((la == null || lo == null) && body.google_url) {
      const parsed = parseGoogleCoords(body.google_url);
      if (parsed) [la, lo] = parsed;
    }

    const sets: string[] = [];
    const params: unknown[] = [];
    const push = (val: unknown) => {
      params.push(val);
      return `$${params.length}`;
    };

    if (la != null && lo != null && !Number.isNaN(la) && !Number.isNaN(lo)) {
      sets.push(`latitude = ${push(la)}`, `longitude = ${push(lo)}`, "geocodificado_em = NOW()");
    }
    for (const [col, key] of [
      ["telefone", "telefone"],
      ["logradouro", "logradouro"],
      ["numero", "numero"],
      ["bairro", "bairro"],
      ["nome_fantasia", "nome_fantasia"],
    ] as const) {
      const val = String(body[key] || "").trim();
      if (val) sets.push(`${col} = ${push(col === "telefone" ? val : val.toUpperCase())}`);
    }

    if (!sets.length) {
      return NextResponse.json({ ok: false, erro: "Informe link/coordenadas do Google ou campo para atualizar." }, { status: 400 });
    }

    const pCnpj = push(cnpj);
    const pool = getCnpjPool();
    const { rows } = await pool.query(
      `UPDATE empresas SET ${sets.join(", ")} WHERE cnpj = ${pCnpj}
       RETURNING uf, municipio, nome_fantasia, razao_social, bairro, telefone, latitude, longitude`,
      params
    );
    if (!rows.length) {
      return NextResponse.json({ ok: false, erro: "CNPJ não encontrado." }, { status: 404 });
    }
    const r = rows[0];

    const idx = loadMunicipiosIndex();
    let ibge = body.ibge as string | undefined;
    if (!ibge) {
      for (const [k, v] of Object.entries(idx)) {
        if (v.u === r.uf && normPy(v.n) === normPy(r.municipio)) {
          ibge = k;
          break;
        }
      }
    }

    if (ibge) {
      const mp = path.join(process.cwd(), `public/mapa-assets/data/m/${ibge}.json`);
      if (fs.existsSync(mp)) {
        const mlist = JSON.parse(fs.readFileSync(mp, "utf8"));
        const cid = cnpj.slice(0, 12);
        const found = mlist.find((it: { id: string }) => it.id === cid);
        if (found && r.latitude != null && r.longitude != null) {
          found.lat = Math.round(Number(r.latitude) * 1e6) / 1e6;
          found.lon = Math.round(Number(r.longitude) * 1e6) / 1e6;
          found.p = "e";
        }
        fs.writeFileSync(mp, JSON.stringify(mlist));
        const cobPath = path.join(process.cwd(), "public/mapa-assets/data/cobertura.json");
        const cob = fs.existsSync(cobPath) ? JSON.parse(fs.readFileSync(cobPath, "utf8")) : {};
        let todos: unknown[] = [];
        for (const k_ of Object.keys(cob)) {
          if (idx[k_]?.u === r.uf) {
            const p_ = path.join(process.cwd(), `public/mapa-assets/data/m/${k_}.json`);
            if (fs.existsSync(p_)) todos = todos.concat(JSON.parse(fs.readFileSync(p_, "utf8")));
          }
        }
        fs.writeFileSync(path.join(process.cwd(), `public/mapa-assets/data/uf/${r.uf}.json`), JSON.stringify(todos));
      }
    }

    return NextResponse.json({
      ok: true,
      cnpj,
      ibge,
      lat: r.latitude != null ? Math.round(Number(r.latitude) * 1e6) / 1e6 : null,
      lon: r.longitude != null ? Math.round(Number(r.longitude) * 1e6) / 1e6 : null,
      telefone: r.telefone || "",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Erro ao salvar";
    return NextResponse.json({ ok: false, erro: msg }, { status: 500 });
  }
}

