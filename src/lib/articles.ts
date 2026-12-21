import fs from "fs";
import path from "path";

/*
 * Fonte única dos artigos do JobPago (mesmo papel do src/lib/storage.ts
 * do visiteaquiraz.com.br, adaptado ao arquivo JSON local).
 *
 * Proteção contra perda em deploy:
 * - Em produção, ARTICLES_FILE_PATH deve apontar para um volume persistente
 *   (ex.: /app/data/articles.json no Coolify). Sem isso, o arquivo vive dentro
 *   do container e um deploy novo volta para a cópia do repositório.
 * - Se o arquivo do volume ainda não existir, a leitura cai para a cópia
 *   versionada em public/data/articles.json (seed), e a primeira gravação
 *   leva seed + artigo novo para o volume — nada se perde na migração.
 * - Toda gravação é atômica (tmp + rename) e guarda uma cópia com carimbo
 *   em <pasta>/backups/, mantendo as 20 mais recentes.
 */

export interface Article {
  id: string;
  title: string;
  summary: string;
  category: string;
  content: string;
  coverImage?: string;
  publishedAt: string;
  updatedAt?: string;
  author?: string;
  tags?: string[];
  status: "published" | "draft";
  featured?: boolean;
}

const SEED_PATH = path.join(process.cwd(), "public/data/articles.json");

export function articlesFilePath(): string {
  return process.env.ARTICLES_FILE_PATH || SEED_PATH;
}

function readList(file: string): Article[] | null {
  try {
    if (!fs.existsSync(file)) return null;
    const parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
    return Array.isArray(parsed) ? (parsed as Article[]) : null;
  } catch {
    return null;
  }
}

export function getAllArticles(): Article[] {
  const primary = readList(articlesFilePath());
  if (primary) return primary;
  return readList(SEED_PATH) ?? [];
}

export function getArticles(onlyPublished = true): Article[] {
  const list = getAllArticles();
  const filtered = onlyPublished
    ? list.filter((a) => a.status === "published")
    : list;
  return [...filtered].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getArticleById(id: string): Article | null {
  return (
    getAllArticles().find((a) => a.id === id && a.status === "published") ??
    null
  );
}

const MAX_BACKUPS = 20;

function backupCurrent(file: string): void {
  if (!fs.existsSync(file)) return;
  /* Nunca dentro de public/ (seria baixavel pela web): sem volume, os
     backups ficam em .articles-backups/ na raiz do app. */
  const dir = file.includes(path.sep + "public" + path.sep)
    ? path.join(process.cwd(), ".articles-backups")
    : path.join(path.dirname(file), "backups");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.copyFileSync(file, path.join(dir, `articles-${stamp}.json`));
  const backups = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith("articles-") && name.endsWith(".json"))
    .sort();
  for (const old of backups.slice(0, Math.max(0, backups.length - MAX_BACKUPS))) {
    fs.unlinkSync(path.join(dir, old));
  }
}

export function saveArticles(articles: Article[]): void {
  const file = articlesFilePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  backupCurrent(file);
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(articles, null, 2), "utf-8");
  fs.renameSync(tmp, file);
}

export function upsertArticle(article: Article): Article[] {
  const stamped: Article = {
    ...article,
    updatedAt: article.updatedAt || new Date().toISOString(),
  };
  const updated = [
    stamped,
    ...getAllArticles().filter((a) => a.id !== stamped.id),
  ];
  saveArticles(updated);
  return updated;
}

export function deleteArticle(id: string): Article[] {
  const updated = getAllArticles().filter((a) => a.id !== id);
  saveArticles(updated);
  return updated;
}
