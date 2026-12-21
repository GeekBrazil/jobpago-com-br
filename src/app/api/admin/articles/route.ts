import { NextRequest, NextResponse } from "next/server";
import { getAllArticles, upsertArticle, deleteArticle } from "@/lib/articles";
import { isAdminRequest } from "@/lib/admin-auth";

/* Gravação via src/lib/articles.ts: escrita atômica, backup com carimbo a
   cada salvamento e suporte a ARTICLES_FILE_PATH em volume persistente,
   para o deploy não apagar os artigos criados no admin.
   Autenticação (src/lib/admin-auth.ts): chave mestra ADMIN_SECRET ou token
   de sessão assinado do login Google, em x-admin-secret ou Bearer,
   com comparação em tempo constante. */

function auth(req: NextRequest): boolean {
  return isAdminRequest(req);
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
