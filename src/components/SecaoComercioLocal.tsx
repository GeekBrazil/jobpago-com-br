"use client";

import { useEffect, useMemo, useState } from "react";
import {
  COMERCIOS_LOCAIS_INICIAIS,
  type ComercioLocalItem,
  type TipoNegocioLocal,
} from "@/data/comercioLocal";

interface SecaoComercioLocalProps {
  portalNome?: string;
  titulo?: string;
  subtitulo?: string;
  feedUrl?: string;
  whatsappAnunciar?: string;
}

const TIPOS_FILTRO: Array<"Todos" | TipoNegocioLocal> = [
  "Todos",
  "Comércio Local",
  "Serviço Local",
  "Hospedagem Local",
];

export default function SecaoComercioLocal({
  portalNome = "JobPago",
  titulo = "Comércio, serviços e hospedagens locais",
  subtitulo = "Negócios físicos da comunidade com site próprio, atendimento rápido no WhatsApp e publicação integrada entre o JobPago e o portal regional.",
  feedUrl = process.env.NEXT_PUBLIC_COMERCIO_FEED_URL || "/api/comercio-local",
  whatsappAnunciar = "5524993326966",
}: SecaoComercioLocalProps) {
  const [itens, setItens] = useState<ComercioLocalItem[]>(COMERCIOS_LOCAIS_INICIAIS);
  const [tipoAtivo, setTipoAtivo] = useState<"Todos" | TipoNegocioLocal>("Todos");
  const [compartilhadoId, setCompartilhadoId] = useState<string | null>(null);

  useEffect(() => {
    if (!feedUrl) return;
    let ativo = true;
    fetch(feedUrl, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!ativo || !d?.ok || !Array.isArray(d.comercios) || !d.comercios.length) return;
        const imgMap = new Map(COMERCIOS_LOCAIS_INICIAIS.map((x) => [x.slug, x.imagemUrl]));
        setItens(
          (d.comercios as ComercioLocalItem[]).map((c) => ({
            ...c,
            imagemUrl: c.imagemUrl || imgMap.get(c.slug),
          }))
        );
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [feedUrl]);

  const filtrados = useMemo(
    () => (tipoAtivo === "Todos" ? itens : itens.filter((c) => c.tipo === tipoAtivo)),
    [itens, tipoAtivo]
  );

  async function compartilharCard(item: ComercioLocalItem) {
    const shareUrl = item.siteUrl || (typeof window !== "undefined" ? `${window.location.origin}/#comercio-local` : "");
    const texto = `${item.nome} (${item.tipo} · ${item.cidade}) — no ${portalNome}: ${shareUrl}`;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: item.nome, text: `${item.nome} · ${item.descricao}`, url: shareUrl });
        setCompartilhadoId(item.id);
        setTimeout(() => setCompartilhadoId(null), 2600);
        return;
      }
    } catch {}

    let copiado = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        copiado = true;
      }
    } catch {}
    if (!copiado) {
      try {
        const ta = document.createElement("textarea");
        ta.value = texto;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copiado = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        copiado = false;
      }
    }
    if (copiado) {
      setCompartilhadoId(item.id);
      setTimeout(() => setCompartilhadoId(null), 2600);
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    }
  }

  return (
    <section id="comercio-local" className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="rounded-xl border border-white/10 bg-[#0d1117] p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-7">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{titulo}</h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">{subtitulo}</p>
          </div>
          <a
            href={`https://wa.me/${whatsappAnunciar}?text=${encodeURIComponent(`Olá, quero incluir meu negócio na seção Comércio, Serviço e Hospedagem Local do ${portalNome}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-300 text-center"
          >
            Incluir meu negócio
          </a>
        </div>

        {/* Filtros limpos */}
        <div className="mt-6 flex flex-wrap gap-2">
          {TIPOS_FILTRO.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setTipoAtivo(tipo)}
              className={`cursor-pointer rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                tipoAtivo === tipo
                  ? "border-amber-400 bg-amber-400 text-slate-950"
                  : "border-white/12 bg-white/5 text-slate-200 hover:border-white/30"
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>

        {/* Grid Limpo com Captura Real */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtrados.map((item) => {
            const waMsg = `Olá, vi a ${item.nome} no ${portalNome} e quero mais informações.`;
            const waShare = `${item.nome} (${item.cidade}) no ${portalNome}: ${item.siteUrl}`;
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-lg border border-white/12 bg-[#141a23] flex flex-col justify-between transition-colors hover:border-amber-400/50"
              >
                <div>
                  {item.imagemUrl && (
                    <a href={item.siteUrl} target="_blank" rel="noopener noreferrer" className="block border-b border-white/10 bg-slate-950">
                      <img
                        src={item.imagemUrl}
                        alt={item.nome}
                        className="aspect-[16/10] w-full object-cover object-top"
                        loading="lazy"
                      />
                    </a>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-amber-300">{item.tipo}</span>
                      <span>{item.categoria}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-white leading-snug">{item.nome}</h3>
                    <p className="mt-1 text-xs text-slate-400">{item.cidade}</p>
                    <p className="mt-3 text-sm text-slate-300 leading-relaxed">{item.descricao}</p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-white/10 flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={item.siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-amber-400 py-2 px-3 text-xs font-bold text-slate-950 text-center transition-colors hover:bg-amber-300"
                    >
                      Abrir site
                    </a>
                    <a
                      href={`https://wa.me/${item.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(waMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-white/15 bg-white/5 py-2 px-3 text-xs font-semibold text-white text-center transition-colors hover:border-white/35"
                    >
                      WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => compartilharCard(item)}
                      className="flex-1 cursor-pointer rounded-md border border-white/12 bg-transparent py-2 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                    >
                      {compartilhadoId === item.id ? "Link copiado" : "Compartilhar card"}
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(waShare)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-white/12 py-2 px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                    >
                      Enviar no Zap
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
