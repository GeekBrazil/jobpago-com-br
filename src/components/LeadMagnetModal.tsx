"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "jp_isca_dismissed_v1";
const CONFIG_URL =
  process.env.NEXT_PUBLIC_ISCAS_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://allancandido.com/api/iscas/config?site=jobpago"
    : "http://127.0.0.1:3001/api/iscas/config?site=jobpago");

interface IscaCfg {
  ativo: boolean;
  badge: string;
  titulo: string;
  subtitulo: string;
  botao_texto: string;
  entrega_tipo: "link" | "pdf";
  entrega_url: string;
  entrega_label: string;
}

export default function LeadMagnetModal() {
  const [open, setOpen] = useState(false);
  const [cfg, setCfg] = useState<IscaCfg>({
    ativo: true,
    badge: "Relatório & Guia Gratuito",
    titulo: "Antes de sair: receba o Guia de Renda na Viagem (Pix sem comissão)",
    subtitulo:
      "Acesse o relatório da Expedição Fortaleza → Paraty e veja como viajantes e comércios locais fecham serviços direto pelo WhatsApp.",
    botao_texto: "Receber Guia Gratuito",
    entrega_tipo: "link",
    entrega_url: "/expedicoes",
    entrega_label: "Ver Expedições & Relatório →",
  });
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    fetch(CONFIG_URL, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setCfg((prev) => ({ ...prev, ...d }));
      })
      .catch(() => {});

    try {
      if (localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {}

    let triggered = false;
    const trigger = () => {
      if (triggered) return;
      triggered = true;
      setOpen(true);
    };

    const timer = window.setTimeout(trigger, 18000);
    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 8) trigger();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };

    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrMsg("");
    setStatus("sending");
    try {
      const res = await fetch("/api/isca", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          origem: "isca-saida-jobpago",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Erro ao enviar");
      }
      setStatus("done");
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {}
    } catch (err) {
      setStatus("error");
      setErrMsg(err instanceof Error ? err.message : "Verifique seu e-mail e tente novamente.");
    }
  }

  if (!open || !cfg.ativo) return null;

  const resolvedUrl =
    cfg.entrega_url.startsWith("/iscas/") && process.env.NODE_ENV !== "production"
      ? `http://127.0.0.1:3001${cfg.entrega_url}`
      : cfg.entrega_url.startsWith("/iscas/")
        ? `https://allancandido.com${cfg.entrega_url}`
        : cfg.entrega_url;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label={cfg.titulo}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-amber-400/25 bg-[#0b101d] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white cursor-pointer"
        >
          <span aria-hidden="true" className="text-lg leading-none">&times;</span>
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[13px] font-bold uppercase tracking-wider text-amber-300">
          <span>{cfg.badge}</span>
        </div>

        <h2 className="mt-3 text-xl font-bold leading-snug text-white">{cfg.titulo}</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">{cfg.subtitulo}</p>

        {status === "done" ? (
          <div className="mt-5 space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <span aria-hidden="true">✓</span>
              <span>Material liberado e enviado para seu e-mail!</span>
            </div>
            <a
              href={resolvedUrl}
              download={cfg.entrega_tipo === "pdf"}
              target={cfg.entrega_tipo === "pdf" || resolvedUrl.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={dismiss}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-95"
            >
              <span>{cfg.entrega_label}</span>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu nome"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Seu melhor e-mail"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp com DDD *"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
            />
            {status === "error" && <p className="text-xs text-rose-400">{errMsg}</p>}
            <button
              type="submit"
              disabled={status === "sending"}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-95 disabled:opacity-60 cursor-pointer"
            >
              <span>{status === "sending" ? "Liberando..." : `${cfg.botao_texto} →`}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
