import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { Pool } from "pg";
import { enviarEmail, molduraJobPago } from "@/lib/email";

const FALLBACK_FILE = path.join(os.tmpdir(), "jobpago-iscas.json");
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, max: 2 })
  : null;

const CRM_URL =
  process.env.CRM_LEADS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/leads"
    : "http://127.0.0.1:3001/api/leads");

const CONFIG_URL =
  process.env.NEXT_PUBLIC_ISCAS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/iscas/config?site=jobpago"
    : "http://127.0.0.1:3001/api/iscas/config?site=jobpago");

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const nome = String(body.nome ?? "").trim().slice(0, 120) || "Visitante";
  const email = String(body.email ?? "").trim().slice(0, 200);
  const whatsapp = String(body.whatsapp ?? "").trim().slice(0, 40);
  const origem = String(body.origem ?? "isca-jobpago").trim().slice(0, 80);

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
  }

  let cfg: { email_assunto?: string; email_corpo?: string; entrega_url?: string; entrega_label?: string } = {};
  try {
    const cr = await fetch(CONFIG_URL, { cache: "no-store" });
    if (cr.ok) cfg = await cr.json();
  } catch {}

  const rawUrl = cfg.entrega_url || "https://www.jobpago.com.br/expedicoes";
  const linkFinal = rawUrl.startsWith("/iscas/") ? `https://allancandido.com${rawUrl}` : rawUrl;
  const assunto = cfg.email_assunto || "Guia Renda na Viagem + Relatório da Expedição (JobPago)";
  const corpo = cfg.email_corpo || "Aqui está o acesso direto ao material do JobPago para gerar renda na estrada sem comissão de aplicativo.";
  const labelBotao = cfg.entrega_label || "Acessar Material";

  // 1. Envia o Guia por e-mail via Resend
  const htmlGuia = molduraJobPago(
    assunto,
    `<p>Olá, <strong>${nome}</strong>.</p>
     <p>${corpo}</p>
     <p style="margin:20px 0;"><a href="${linkFinal}" style="background:#f59e0b;color:#090d16;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold;">${labelBotao}</a></p>
     <p style="font-size:14px;color:#64748b;">Link direto: ${linkFinal}</p>`,
  );
  await enviarEmail(email, assunto, htmlGuia, `Olá ${nome}, ${corpo} Acesse: ${linkFinal}`).catch(() => false);

  // 2. Centraliza o lead no CRM do allancandido.com
  fetch(CRM_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nome,
      email,
      contato: whatsapp || email,
      interesse: "guia-renda-viagem",
      origem,
      lgpdConsent: true,
    }),
  }).catch(() => {});

  // 3. Backup local no Postgres/tmp do JobPago
  let savedPg = false;
  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS iscas_leads (
          id SERIAL PRIMARY KEY,
          nome VARCHAR(120),
          email VARCHAR(200) NOT NULL,
          whatsapp VARCHAR(40),
          origem VARCHAR(80),
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);
      await pool.query(
        "INSERT INTO iscas_leads (nome, email, whatsapp, origem) VALUES ($1, $2, $3, $4)",
        [nome, email, whatsapp, origem]
      );
      savedPg = true;
    } catch {
      savedPg = false;
    }
  }

  if (!savedPg) {
    try {
      const existing = fs.existsSync(FALLBACK_FILE)
        ? JSON.parse(fs.readFileSync(FALLBACK_FILE, "utf-8"))
        : [];
      existing.push({ nome, email, whatsapp, origem, createdAt: new Date().toISOString() });
      fs.writeFileSync(FALLBACK_FILE, JSON.stringify(existing.slice(-500), null, 2));
    } catch {}
  }

  return NextResponse.json({ ok: true });
}
