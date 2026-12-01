import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";
import {
  COMERCIOS_LOCAIS_INICIAIS,
  type ComercioLocalItem,
  type TipoNegocioLocal,
} from "@/data/comercioLocal";

export const dynamic = "force-dynamic";

const DATA_PATH = path.join(process.cwd(), "data", "comercios-locais.json");
const PORTAL_DOMAIN = process.env.NEXT_PUBLIC_PORTAL_DOMAIN || "jobpago.com.br";
// Sem valor padrão: sem COMERCIO_SYNC_TOKEN no ambiente, a replicação entre portais fica desligada.
const SYNC_TOKEN = process.env.COMERCIO_SYNC_TOKEN || "";
const PEER_URLS = (
  process.env.COMERCIO_PEER_URLS ||
  "http://127.0.0.1:3026/api/comercio-local,http://127.0.0.1:3025/api/comercio-local"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const IGNORED_PUBLIC_DIRS = new Set([
  "images",
  "img",
  "assets",
  "icons",
  "icones",
  "fonts",
  "css",
  "js",
  "data",
  "vitrine",
  "cenario",
  "leaflet",
  "speedtest",
  "campus",
  "icones-rodoviarios",
]);

function normalizeTipo(raw?: string): TipoNegocioLocal {
  const v = String(raw || "").toLowerCase();
  if (v.includes("hosped") || v.includes("pousada") || v.includes("hotel") || v.includes("temporada")) {
    return "Hospedagem Local";
  }
  if (v.includes("servi") || v.includes("consult") || v.includes("clinica") || v.includes("oficina")) {
    return "Serviço Local";
  }
  return "Comércio Local";
}

function readStored(): ComercioLocalItem[] {
  try {
    if (!fs.existsSync(DATA_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    return Array.isArray(parsed?.comercios) ? parsed.comercios : [];
  } catch {
    return [];
  }
}

function writeStored(comercios: ComercioLocalItem[]) {
  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  fs.writeFileSync(DATA_PATH, JSON.stringify({ updatedAt: Date.now(), comercios }, null, 2), "utf-8");
}

function discoverStaticSubsites(): ComercioLocalItem[] {
  const pubDir = path.join(process.cwd(), "public");
  if (!fs.existsSync(pubDir)) return [];
  const discovered: ComercioLocalItem[] = [];
  for (const entry of fs.readdirSync(pubDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || IGNORED_PUBLIC_DIRS.has(entry.name)) continue;
    const subDir = path.join(pubDir, entry.name);
    const metaFile = path.join(subDir, "comercio.json");
    const htmlFile = path.join(subDir, "index.html");
    if (!fs.existsSync(metaFile) && !fs.existsSync(htmlFile)) continue;

    let meta: Partial<ComercioLocalItem> = {};
    if (fs.existsSync(metaFile)) {
      try {
        meta = JSON.parse(fs.readFileSync(metaFile, "utf-8"));
      } catch {}
    }
    let htmlTitle = "";
    let htmlDesc = "";
    if (fs.existsSync(htmlFile)) {
      const html = fs.readFileSync(htmlFile, "utf-8").slice(0, 6000);
      htmlTitle = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || "";
      htmlDesc =
        html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim() || "";
    }
    const slug = entry.name.toLowerCase();
    discovered.push({
      id: slug,
      slug,
      nome: meta.nome || htmlTitle || slug.replace(/-/g, " "),
      tipo: normalizeTipo(meta.tipo || meta.categoria),
      categoria: meta.categoria || "Negócio Local",
      cidade: meta.cidade || "Aquiraz · CE",
      descricao: meta.descricao || htmlDesc || `Site oficial publicado em ${PORTAL_DOMAIN}/${slug}.`,
      siteUrl: meta.siteUrl || `https://${PORTAL_DOMAIN}/${slug}`,
      whatsapp: String(meta.whatsapp || "").replace(/\D/g, ""),
      instagram: meta.instagram || "",
      origemPortal: PORTAL_DOMAIN,
      verificado: true,
    });
  }
  return discovered;
}

function getMergedCatalog(): ComercioLocalItem[] {
  const map = new Map<string, ComercioLocalItem>();
  for (const item of COMERCIOS_LOCAIS_INICIAIS) map.set(item.slug, item);
  for (const item of discoverStaticSubsites()) {
    if (!map.has(item.slug)) map.set(item.slug, item);
  }
  for (const item of readStored()) map.set(item.slug, item);
  return Array.from(map.values()).sort((a, b) => (b.atualizadoEm || 0) - (a.atualizadoEm || 0));
}

/** Escrita só com sessão/segredo de admin OU token de sincronização entre portais (tempo constante). */
function podeEscrever(req: NextRequest): boolean {
  const recebido = req.headers.get("x-sync-token") || "";
  if (SYNC_TOKEN && recebido) {
    const a = Buffer.from(SYNC_TOKEN, "utf8");
    const b = Buffer.from(recebido, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }
  return autorizadoAdmin(req);
}

async function replicateToPeers(item: ComercioLocalItem) {
  const results: Array<{ url: string; ok: boolean }> = [];
  if (!SYNC_TOKEN) return results;
  await Promise.all(
    PEER_URLS.map(async (peerUrl) => {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(peerUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-sync-hop": "1",
            "x-sync-token": SYNC_TOKEN,
          },
          body: JSON.stringify(item),
          signal: controller.signal,
        });
        clearTimeout(t);
        results.push({ url: peerUrl, ok: res.ok });
      } catch {
        results.push({ url: peerUrl, ok: false });
      }
    })
  );
  return results;
}

export async function GET() {
  return NextResponse.json(
    { ok: true, portal: PORTAL_DOMAIN, comercios: getMergedCatalog() },
    {
      headers: {
        "Cache-Control": "no-store",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

export async function POST(req: NextRequest) {
  if (!podeEscrever(req)) {
    return NextResponse.json({ ok: false, error: "nao-autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const rawSlug = String(body.slug || body.nome || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const nome = String(body.nome || "").trim();
    if (!rawSlug || !nome) {
      return NextResponse.json({ ok: false, error: "Informe slug e nome do negócio." }, { status: 400 });
    }

    const item: ComercioLocalItem = {
      id: rawSlug,
      slug: rawSlug,
      nome,
      tipo: normalizeTipo(body.tipo || body.categoria),
      categoria: String(body.categoria || "Negócio Local").trim(),
      cidade: String(body.cidade || "Aquiraz · CE").trim(),
      descricao: String(body.descricao || `Atendimento local e site oficial de ${nome}.`).trim(),
      siteUrl: String(body.siteUrl || `https://${PORTAL_DOMAIN}/${rawSlug}`).trim(),
      whatsapp: String(body.whatsapp || "").replace(/\D/g, ""),
      instagram: String(body.instagram || "").trim().replace(/^@/, ""),
      origemPortal: String(body.origemPortal || PORTAL_DOMAIN).trim(),
      verificado: body.verificado !== false,
      atualizadoEm: Date.now(),
    };

    const stored = readStored().filter((x) => x.slug !== rawSlug);
    stored.unshift(item);
    writeStored(stored);

    // Replicação bidirecional automática para Visite Aquiraz + Hub (anti-loop via x-sync-hop)
    const isHop = req.headers.get("x-sync-hop") === "1";
    const syncedPeers = isHop ? [] : await replicateToPeers(item);

    return NextResponse.json(
      { ok: true, portal: PORTAL_DOMAIN, item, syncedPeers, total: getMergedCatalog().length },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-sync-hop, x-sync-token",
    },
  });
}

