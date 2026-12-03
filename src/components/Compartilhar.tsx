"use client";

import { useState } from "react";
import { useIdioma } from "@/components/useIdioma";
import { L } from "@/lib/i18n";

const FORMATOS = [
  ["feed", "Instagram (feed)"],
  ["story", "Stories"],
  ["link", "X / Facebook"],
] as const;

export default function Compartilhar({ card, titulo, link, compacto = false }: { card: string; titulo: string; link: string; compacto?: boolean }) {
  const [idioma] = useIdioma();
  const [open, setOpen] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [estado, setEstado] = useState("");

  const encUrl = encodeURIComponent(link);
  const encText = encodeURIComponent(titulo);
  const encFull = encodeURIComponent(`${titulo} ${link}`);

  async function baixarCard(formato: string) {
    setEstado("…");
    try {
      const r = await fetch(`${card}?formato=${formato}`);
      if (!r.ok) throw new Error();
      const blob = await r.blob();
      const arquivo = new File([blob], `jobpago-${formato}.png`, { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: titulo, text: `${titulo} ${link}` });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = arquivo.name;
        a.click();
        URL.revokeObjectURL(a.href);
      }
      setEstado("");
    } catch (e) {
      setEstado(e instanceof DOMException && e.name === "AbortError" ? "" : L(idioma, "Não deu — tente de novo.", "No funcionó, probá de nuevo.", "That didn't work — try again."));
    }
  }

  function copiar() {
    navigator.clipboard?.writeText(`${titulo} ${link}`).then(() => {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    });
  }

  return (
    <div className={compacto ? "mt-3" : "mt-6"}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-secondary-glass rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-2"
      >
        <span>🔗</span>
        <span>{L(idioma, "Compartilhar", "Compartir", "Share")}</span>
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#FAF7F0] text-[#0A192F] p-5 shadow-2xl border border-black/10"
          >
            <div className="flex items-center justify-between mb-3">
              <strong className="text-base">{L(idioma, "Compartilhar", "Compartir", "Share")}</strong>
              <button type="button" onClick={() => setOpen(false)} className="w-8 h-8 rounded-full border border-black/15 bg-white text-sm">✕</button>
            </div>
            <p className="text-xs text-slate-600 mb-3 truncate">{titulo}</p>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <a href={`https://wa.me/?text=${encFull}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold no-underline text-[#0A192F]">
                <span className="w-6 h-6 rounded-md bg-[#25D366] text-white flex items-center justify-center font-bold">W</span> WhatsApp
              </a>
              <button type="button" onClick={() => { copiar(); window.open("https://www.instagram.com/", "_blank"); }} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#0A192F]">
                <span className="w-6 h-6 rounded-md text-white flex items-center justify-center font-bold" style={{ background: "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)" }}>IG</span> Instagram
              </button>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encUrl}&quote=${encText}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold no-underline text-[#0A192F]">
                <span className="w-6 h-6 rounded-md bg-[#1877F2] text-white flex items-center justify-center font-bold">f</span> Facebook
              </a>
              <a href={`https://t.me/share/url?url=${encUrl}&text=${encText}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold no-underline text-[#0A192F]">
                <span className="w-6 h-6 rounded-md bg-[#229ED9] text-white flex items-center justify-center font-bold">TG</span> Telegram
              </a>
              <a href={`https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold no-underline text-[#0A192F]">
                <span className="w-6 h-6 rounded-md bg-[#111827] text-white flex items-center justify-center font-bold">𝕏</span> X / Twitter
              </a>
              <a href={`https://pinterest.com/pin/create/button/?url=${encUrl}&description=${encText}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold no-underline text-[#0A192F]">
                <span className="w-6 h-6 rounded-md bg-[#E60023] text-white flex items-center justify-center font-bold">P</span> Pinterest
              </a>
              <button type="button" onClick={copiar} className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#0A192F]">
                <span>🔗</span> {copiado ? "Copiado!" : "Copiar Link"}
              </button>
            </div>

            <div className="pt-2 border-t border-black/10 flex flex-wrap gap-1.5">
              {FORMATOS.map(([f, rotulo]) => (
                <button key={f} type="button" onClick={() => baixarCard(f)} className="px-2.5 py-1.5 rounded-lg bg-slate-200/80 text-[11px] font-semibold text-slate-800">
                  ⬇ {rotulo}
                </button>
              ))}
            </div>
            {estado && <p className="mt-2 text-xs text-slate-500">{estado}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
