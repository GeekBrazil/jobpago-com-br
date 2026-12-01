"use client";

import { IDIOMAS, type Idioma } from "@/lib/textosEstrada";

const ROTULOS_COMPACTOS: Record<Idioma, string> = {
  pt: "PT",
  es: "ES",
  en: "EN",
};

export default function SeletorIdioma({ idioma, onChange }: { idioma: Idioma; onChange: (i: Idioma) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-white/15 overflow-hidden text-xs font-bold shrink-0 shadow-sm" role="group" aria-label="Idioma / Language">
      {IDIOMAS.map(([id, nome]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={idioma === id}
          title={nome}
          className={`px-2.5 py-1 transition-colors cursor-pointer ${
            idioma === id ? "bg-amber-400 text-slate-950 font-black" : "text-slate-300 hover:bg-white/10"
          }`}
        >
          {ROTULOS_COMPACTOS[id] ?? nome}
        </button>
      ))}
    </div>
  );
}
