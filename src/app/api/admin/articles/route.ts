import { NextRequest, NextResponse } from "next/server";
import { getAllArticles, upsertArticle, deleteArticle } from "@/lib/articles";

const ADMIN_SECRET = process.env.ADMIN_SECRET || "";

/* Gravação via src/lib/articles.ts: escrita atômica, backup com carimbo a
   cada salvamento e suporte a ARTICLES_FILE_PATH em volume persistente,
   para o deploy não apagar os artigos criados no admin. */

function auth(req: NextRequest): boolean {
  const secret = req.headers.get("x-admin-secret") || "";
  if (ADMIN_SECRET && secret === ADMIN_SECRET) return true;

  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ") && ADMIN_SECRET && authHeader.slice(7).trim() === ADMIN_SECRET) return true;

  const adminEmail = req.headers.get("x-admin-email") || "";
  if ((adminEmail === "angravirtualpro@gmail.com" || adminEmail === "allan@allancandido.com") && ADMIN_SECRET && secret === ADMIN_SECRET) {
    return true;
  }

  return false;
}

export async function GET(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(getAllArticles());
}

export async function POST(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const article = await req.json();
    if (!article.id || !article.title) {
      return NextResponse.json({ error: "id e title são obrigatórios" }, { status: 400 });
    }

    const updatedList = upsertArticle(article);

    return NextResponse.json({ ok: true, total: updatedList.length, article });
  } catch (e) {
    const message = e instanceof Error ? e.message : "erro ao salvar artigo";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!auth(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id é obrigatório" }, { status: 400 });

  deleteArticle(id);
  return NextResponse.json({ ok: true });
}
