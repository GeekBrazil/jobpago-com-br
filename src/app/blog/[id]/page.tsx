import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getArticleById } from "@/lib/articles";
import { idiomaServidor } from "@/lib/idiomaServidor";
import { L } from "@/lib/i18n";

/* Artigo novo do admin aparece na hora, sem rebuild (mesmo padrão do
   visiteaquiraz.com.br). */
export const dynamic = "force-dynamic";

const SITE = "https://www.jobpago.com.br";


export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const article = getArticleById(id);
  if (!article) return { title: L(await idiomaServidor(), "Artigo não encontrado", "Artículo no encontrado", "Article not found") + " · JobPago" };
  const url = `/blog/${article.id}`;
  return {
    title: `${article.title} · JobPago`,
    description: article.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.summary,
      siteName: "JobPago",
      locale: "pt_BR",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      authors: [article.author || "Allan Candido"],
      section: article.category,
      images: article.coverImage ? [{ url: article.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  };
}

export default async function ArticlePage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const i = await idiomaServidor();
  const t = (pt: string, es: string, en: string) => L(i, pt, es, en);
  const article = getArticleById(id);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    image: article.coverImage ? [article.coverImage] : undefined,
    author: { "@type": "Person", name: article.author || "Allan Candido" },
    publisher: {
      "@type": "Organization",
      name: "JobPago",
      url: SITE,
      logo: { "@type": "ImageObject", url: `${SITE}/icon-192.png` },
    },
    articleSection: article.category,
    inLanguage: "pt-BR",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE}/blog/${article.id}`,
    },
  };

  return (
    <div className="min-h-screen text-slate-100 selection:bg-amber-500 selection:text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="sticky top-0 z-40 glass-panel border-b border-white/5 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/blog" className="flex items-center gap-3">
            <span className="text-xl sm:text-2xl font-black text-white">
              JobPago<span className="text-amber-400">.</span>
            </span>
            <span className="text-xs text-slate-400 font-mono">/ blog</span>
          </Link>

          <Link
            href="/blog"
            className="btn-secondary-glass text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5"
          >
            ← {t("Voltar para o Blog", "Volver al blog", "Back to the blog")}
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {article.category}
          </span>
          <span className="text-xs text-slate-500 font-mono">
            {new Date(article.publishedAt).toLocaleDateString(i === "en" ? "en-GB" : i === "es" ? "es-AR" : "pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-4">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
          {article.summary}
        </p>

        {article.coverImage && (
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full max-h-96 object-cover rounded-2xl mb-8 border border-white/10"
          />
        )}

        <hr className="border-white/10 mb-8" />

        <article
          className="text-slate-300 leading-relaxed space-y-4 text-base"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        <div className="mt-12 pt-8 border-t border-white/10 flex justify-between items-center">
          <Link href="/blog" className="text-xs font-bold text-slate-400 hover:text-white">
            ← {t("Todos os artigos", "Todos los artículos", "All articles")}
          </Link>
          <Link href="/parceiros/planos" className="text-xs font-bold px-4 py-2 rounded-xl bg-amber-500 text-black">
            {t("Conhecer JobPago Pro →", "Conocer JobPago Pro →", "Discover JobPago Pro →")}
          </Link>
        </div>
      </main>
    </div>
  );
}
