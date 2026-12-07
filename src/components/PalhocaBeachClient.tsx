"use client";

import { useMemo, useState } from "react";

type Category = "todos" | "chapa" | "acompanhamentos" | "sushi" | "bebidas";

interface MenuItem {
  id: string;
  cat: Exclude<Category, "todos">;
  name: string;
  desc: string;
  tag?: string;
  priceLabel: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: "picanha-australiana",
    cat: "chapa",
    name: "Picanha Australiana Bovina na Chapa",
    desc: "Corte nobre selecionado, grelhado na chapa quente com sal grosso e alho assado. Serve 2 a 3 pessoas.",
    tag: "Carro-chefe",
    priceLabel: "Consultar valor do dia",
  },
  {
    id: "carneiro-chapa",
    cat: "chapa",
    name: "Carneiro na Chapa",
    desc: "Cortes macios de carneiro temperados na casa e servidos chiando na chapa de ferro.",
    tag: "Especialidade",
    priceLabel: "Consultar valor do dia",
  },
  {
    id: "suina-chapa",
    cat: "chapa",
    name: "Picanha Suína na Chapa",
    desc: "Suculenta por dentro e dourada por fora, finalizada com ervas e limão na chapa.",
    priceLabel: "Consultar valor do dia",
  },
  {
    id: "baiao-farofa",
    cat: "acompanhamentos",
    name: "Baião de Dois + Farofa + Vinagrete",
    desc: "Acompanhamento completo para a chapa: baião cremoso com queijo coalho, farofa crocante e vinagrete fresco.",
    priceLabel: "Porção",
  },
  {
    id: "macaxeira-coalho",
    cat: "acompanhamentos",
    name: "Macaxeira Frita & Queijo Coalho na Brasa",
    desc: "Macaxeira sequinha por fora e macia por dentro com espetinhos de queijo coalho dourado.",
    priceLabel: "Porção",
  },
  {
    id: "combinado-sushi",
    cat: "sushi",
    name: "Combinado Sushi Palhoça Beach",
    desc: "Seleção fresca de sushis, uramakis e sashimis preparados na hora para acompanhar sua noite.",
    tag: "Sushi",
    priceLabel: "Consultar peças",
  },
  {
    id: "vinhos-espumantes",
    cat: "bebidas",
    name: "Carta de Vinhos & Espumantes",
    desc: "Rótulos tintos, brancos e espumantes gelados para harmonizar com a picanha na chapa.",
    priceLabel: "Garrafa / Taça",
  },
  {
    id: "cervejas-geladas",
    cat: "bebidas",
    name: "Cervejas Geladas & Drinks",
    desc: "Balde de cerveja trincando e drinks refrescantes pós-praia em Porto das Dunas.",
    priceLabel: "Consultar opções",
  },
];

const TEL_DISPLAY = "(85) 3361-7428";
const WA_NUMBER = "558533617428";
const INSTAGRAM_URL = "https://www.instagram.com/picanhariapalhocabeach/";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Picanharia+Palhoca+Beach+Porto+das+Dunas+Estrada+do+Beach+Park+Aquiraz+CE";

const SvgIcon = ({ d, className = "h-4 w-4", fill = "none" }: { d: string; className?: string; fill?: string }) => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={d} />
  </svg>
);

const MapPin = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10zm0-7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
);
const MessageCircle = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
);
const Minus = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M5 12h14" />
);
const Plus = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M12 5v14M5 12h14" />
);
const Phone = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
);
const ShoppingBag = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" />
);
const ShieldCheck = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zm-3-10 2 2 4-4" />
);
const Navigation = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M3 11l19-9-9 19-2-8-8-2z" />
);
const Star = ({ className }: { className?: string }) => (
  <SvgIcon className={className} fill="currentColor" d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
);
const ExternalLink = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
);

function PalhocaLogo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const isLg = size === "lg";
  return (
    <div className={`inline-flex items-center ${isLg ? "gap-3.5" : "gap-2.5"}`}>
      {/* Selo circular escuro (#1A1412) com borda dourada (#D4A017) e touro estilizado */}
      <svg
        viewBox="0 0 96 96"
        className={isLg ? "h-14 w-14 shrink-0" : "h-11 w-11 shrink-0"}
        aria-hidden="true"
      >
        <circle cx="48" cy="48" r="45" fill="#1A1412" stroke="#D4A017" strokeWidth="3" />
        {/* Chifres e cabeça do touro */}
        <path
          d="M27 28c2 8 8 12 13 13l3 14h10l3-14c5-1 11-5 13-13-4 4-9 6-14 5-3-2-11-2-14 0-5 1-10-1-14-5z"
          fill="#FAF5EE"
        />
        <circle cx="42" cy="42" r="1.5" fill="#1A1412" />
        <circle cx="54" cy="42" r="1.5" fill="#1A1412" />
        <text
          x="48"
          y="71"
          fill="#D4A017"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
          letterSpacing="1.1"
        >
          PICANHARIA
        </text>
        <text
          x="48"
          y="81"
          fill="#FAF5EE"
          fontSize="6.8"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
        >
          Palhoça Beach
        </text>
      </svg>

      <div className="leading-none">
        <span
          style={{ fontFamily: "var(--font-display), sans-serif" }}
          className={`${isLg ? "text-2xl sm:text-3xl" : "text-lg"} font-extrabold tracking-tight text-[#111111]`}
        >
          PICANHARIA <span className="text-[#D4A017]">Palhoça Beach</span>
        </span>
        <p
          className={`${isLg ? "text-[11px] mt-1" : "text-[9.5px] mt-0.5"} font-bold uppercase tracking-[0.14em] text-[#52525B]`}
        >
          Porto das Dunas · Estrada do Beach Park
        </p>
      </div>
    </div>
  );
}

export default function PalhocaBeachClient() {
  const [cat, setCat] = useState<Category>("todos");
  const [cart, setCart] = useState<Record<string, number>>({
    "picanha-australiana": 1,
  });
  const [clienteNome, setClienteNome] = useState("");
  const [modoEntrega, setModoEntrega] = useState<"mesa" | "retirada">("mesa");
  const [observacao, setObservacao] = useState("");

  const filtered = useMemo(
    () => (cat === "todos" ? MENU_ITEMS : MENU_ITEMS.filter((i) => i.cat === cat)),
    [cat]
  );

  const selectedList = useMemo(
    () =>
      MENU_ITEMS.filter((i) => (cart[i.id] || 0) > 0).map((i) => ({
        ...i,
        qty: cart[i.id],
      })),
    [cart]
  );

  const totalItems = useMemo(
    () => Object.values(cart).reduce((acc, n) => acc + n, 0),
    [cart]
  );

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  const whatsappUrl = useMemo(() => {
    const linhas =
      selectedList.length > 0
        ? selectedList.map((i) => `• ${i.qty}x ${i.name}`).join("\n")
        : "• Quero reservar mesa / consultar o cardápio de hoje";

    const msg = [
      "Olá *Picanharia Palhoça Beach*! Quero fazer um pedido / reserva:",
      clienteNome.trim() ? `*Cliente:* ${clienteNome.trim()}` : "",
      "",
      "*Itens:*",
      linhas,
      "",
      `*Atendimento:* ${modoEntrega === "mesa" ? "Reserva de mesa no local" : "Retirada / Delivery"}`,
      observacao.trim() ? `*Obs:* ${observacao.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [clienteNome, modoEntrega, observacao, selectedList]);

  return (
    <div
      style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
      className="min-h-screen bg-[#FAFAFA] text-[#111111] selection:bg-[#D4A017] selection:text-[#111111]"
    >
      <header className="sticky top-0 z-40 h-[72px] border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5">
          <PalhocaLogo size="sm" />

          <div className="flex items-center gap-2.5">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111] transition sm:inline-flex no-underline whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              @picanhariapalhocabeach
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#D4A017] px-4 py-2 text-xs font-extrabold text-[#111111] hover:bg-[#C29112] active:scale-[0.98] transition no-underline whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" />
              Reservar / Pedir {totalItems > 0 ? `(${totalItems})` : ""}
            </a>
          </div>
        </div>
      </header>

      {/* 1. HERO FULL-BLEED — LARGURA TOTAL NA PRIMEIRA DOBRA */}
      <section className="relative w-full min-h-[calc(100svh-72px)] flex items-end sm:items-center overflow-hidden border-b border-[#E4E4E7] bg-[#1A1412]">
        <img
          src="/palhocabeach/hero-picanha.jpg"
          alt="Picanha Australiana na Chapa da Picanharia Palhoça Beach em Porto das Dunas"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1A1412]/90 via-[#1A1412]/55 to-[#1A1412]/25 sm:bg-gradient-to-r sm:from-[#1A1412]/90 sm:via-[#1A1412]/55 sm:to-[#1A1412]/20"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A017]/50 bg-[#1A1412]/70 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-[#D4A017]">
              <Star className="h-3.5 w-3.5 fill-[#D4A017] text-[#D4A017]" />
              Porto das Dunas · Estrada do Beach Park · 3.255 seguidores
            </div>

            <h1
              style={{
                fontFamily: "var(--font-display), sans-serif",
                fontSize: "clamp(2.25rem, 5vw, 4.1rem)",
                lineHeight: 1.03,
                letterSpacing: "-0.03em",
              }}
              className="mt-5 font-extrabold text-white"
            >
              Picanha Australiana, carneiro e suína na chapa em Porto das Dunas.
            </h1>

            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-white/90 sm:text-lg">
              Na Estrada do Beach Park: carnes nobres na chapa, sushi fresco, vinhos e cerveja gelada. Reserve sua mesa ou peça pelo WhatsApp.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#cardapio"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A017] px-7 py-3.5 text-sm font-extrabold text-[#111111] hover:bg-[#C29112] active:scale-[0.98] transition no-underline whitespace-nowrap shadow-lg"
              >
                Ver Cardápio &amp; Reservar
                <ShoppingBag className="h-4 w-4" />
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#1A1412]/60 backdrop-blur-sm px-6 py-3.5 text-sm font-bold text-white hover:bg-[#1A1412]/85 transition no-underline whitespace-nowrap"
              >
                <Navigation className="h-4 w-4 text-[#D4A017]" />
                Como Chegar
              </a>
            </div>

            <div className="mt-8 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-white/15 bg-[#1A1412]/70 backdrop-blur-sm px-4 py-3 text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Phone className="h-3.5 w-3.5 text-[#D4A017]" />
                Tel / WhatsApp: {TEL_DISPLAY}
              </span>
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <MapPin className="h-3.5 w-3.5 text-[#D4A017]" />
                Estrada do Beach Park · Porto das Dunas, Aquiraz/CE
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* VITRINE DE FOTOS DA CASA */}
      <section className="border-b border-[#E4E4E7] bg-white py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                catId: "chapa" as const,
                img: "/palhocabeach/hero-picanha.jpg",
                title: "Picanha Australiana na Chapa",
                desc: "Cortes bovinos selecionados servidos chiando na chapa com farofa e baião.",
              },
              {
                catId: "acompanhamentos" as const,
                img: "/palhocabeach/carneiro-suina.jpg",
                title: "Carneiro, Suína & Coalho",
                desc: "Carneiro e suína na chapa acompanhados de macaxeira e queijo coalho.",
              },
              {
                catId: "sushi" as const,
                img: "/palhocabeach/sushi-drinks.jpg",
                title: "Sushi, Vinhos & Cerveja Gelada",
                desc: "Combinados frescos de sushi, carta de vinhos e espumantes na praia.",
              },
            ].map((card) => (
              <a
                key={card.catId}
                href="#cardapio"
                onClick={() => setCat(card.catId)}
                className="group overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] transition hover:border-[#111111] no-underline"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4F4F5]">
                  <img
                    src={card.img}
                    alt={card.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-[#111111]">{card.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">{card.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. CARDÁPIO INTERATIVO + RESERVA DIRETA */}
      <section id="cardapio" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="flex flex-col gap-5 border-b border-[#E4E4E7] pb-6">
          <h2
            style={{ fontFamily: "var(--font-display), sans-serif" }}
            className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl"
          >
            Escolha seus pratos ou reserve sua mesa
          </h2>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "todos", label: "Tudo" },
                { id: "chapa", label: "Carnes na Chapa" },
                { id: "acompanhamentos", label: "Acompanhamentos" },
                { id: "sushi", label: "Sushi" },
                { id: "bebidas", label: "Vinhos & Cervejas" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCat(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  cat === tab.id
                    ? "bg-[#1A1412] text-[#D4A017]"
                    : "border border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {filtered.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                    qty > 0
                      ? "border-[#1A1412] bg-white shadow-sm"
                      : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#111111]">{item.name}</h3>
                      {item.tag && (
                        <span className="shrink-0 rounded-full bg-[#FEF3C7] border border-[#D4A017]/50 px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{item.desc}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F4F4F5] pt-3.5">
                    <span className="font-mono text-xs font-semibold text-[#52525B]">
                      {item.priceLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      {qty > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label={`Remover ${item.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D4D4D8] text-[#111111] hover:bg-[#F4F4F5] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center font-mono text-sm font-bold text-[#111111]">
                            {qty}
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#D4A017] px-3.5 text-xs font-extrabold text-[#111111] hover:bg-[#C29112] active:scale-[0.98] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {qty === 0 ? "Adicionar" : ""}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-[#E4E4E7] bg-white p-6">
            <h3
              style={{ fontFamily: "var(--font-display), sans-serif" }}
              className="text-xl font-extrabold text-[#111111]"
            >
              Seu Pedido / Reserva ({totalItems})
            </h3>

            {selectedList.length === 0 ? (
              <p className="mt-3 text-sm text-[#52525B]">
                Selecione os pratos ao lado ou clique abaixo para reservar sua mesa direto no WhatsApp.
              </p>
            ) : (
              <ul className="mt-4 space-y-2 border-b border-[#F4F4F5] pb-4">
                {selectedList.map((it) => (
                  <li key={it.id} className="flex items-center justify-between text-sm">
                    <span className="text-[#111111]">
                      <strong className="bg-[#FEF3C7] px-1.5 py-0.5 rounded text-[#111111]">{it.qty}x</strong>{" "}
                      {it.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(it.id, -it.qty)}
                      className="text-xs font-medium text-[#71717A] hover:text-[#111111] cursor-pointer"
                    >
                      remover
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="pb-nome" className="block text-xs font-bold text-[#111111]">
                  Seu nome
                </label>
                <input
                  id="pb-nome"
                  type="text"
                  value={clienteNome}
                  onChange={(e) => setClienteNome(e.target.value)}
                  placeholder="Ex: Carlos / Ana"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModoEntrega("mesa")}
                  className={`rounded-full py-2.5 text-xs font-bold cursor-pointer transition ${
                    modoEntrega === "mesa"
                      ? "bg-[#1A1412] text-[#D4A017]"
                      : "border border-[#D4D4D8] bg-[#FAFAFA] text-[#3F3F46]"
                  }`}
                >
                  Reservar Mesa
                </button>
                <button
                  type="button"
                  onClick={() => setModoEntrega("retirada")}
                  className={`rounded-full py-2.5 text-xs font-bold cursor-pointer transition ${
                    modoEntrega === "retirada"
                      ? "bg-[#1A1412] text-[#D4A017]"
                      : "border border-[#D4D4D8] bg-[#FAFAFA] text-[#3F3F46]"
                  }`}
                >
                  Retirada / Delivery
                </button>
              </div>

              <div>
                <label htmlFor="pb-obs" className="block text-xs font-bold text-[#111111]">
                  Observações (opcional)
                </label>
                <input
                  id="pb-obs"
                  type="text"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex: ponto da carne, horário, número de pessoas"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#D4A017] px-6 py-3.5 text-sm font-extrabold text-[#111111] hover:bg-[#C29112] active:scale-[0.98] transition no-underline"
            >
              <MessageCircle className="h-5 w-5" />
              Enviar no WhatsApp ({TEL_DISPLAY})
            </a>
          </aside>
        </div>
      </section>

      <footer className="border-t border-[#E4E4E7] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#111111]">
              <ShieldCheck className="h-4 w-4 text-[#111111]" />
              Picanharia Palhoça Beach · Porto das Dunas
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              Estrada do Beach Park · Porto das Dunas, Aquiraz/CE · Tel: {TEL_DISPLAY} · @picanhariapalhocabeach
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-[#FAFAFA] px-4 py-2 text-xs font-bold text-[#111111] hover:border-[#111111] no-underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Instagram
            </a>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-[#FAFAFA] px-4 py-2 text-xs font-bold text-[#111111] hover:border-[#111111] no-underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              Google Maps
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

