"use client";

import { useMemo, useState } from "react";
import { Kaushan_Script } from "next/font/google";

const brush = Kaushan_Script({ weight: "400", subsets: ["latin"], display: "swap" });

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
const Clock = ({ className }: { className?: string }) => (
  <SvgIcon className={className} d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4v6l4 2" />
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

type Category = "todos" | "marmitaria" | "churrasco" | "pizzas" | "bebidas" | "lazer";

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
    id: "marmita-dia",
    cat: "marmitaria",
    name: "Marmita Caseira Completa (Delivery)",
    desc: "Almoço caseiro bem servido com opção de carne na brasa, baião de dois ou arroz, feijão, macaxeira e salada.",
    tag: "Marmitaria & Delivery",
    priceLabel: "Consultar cardápio do dia",
  },
  {
    id: "prato-regional",
    cat: "marmitaria",
    name: "Prato Regional (Baião / Panelada / Carne do Sol)",
    desc: "Prato quente da casa com queijo coalho, cheiro-verde fresco e acompanhamentos tradicionais.",
    tag: "Destaque do perfil",
    priceLabel: "Consultar valor",
  },
  {
    id: "self-service",
    cat: "marmitaria",
    name: "Self-Service s/ Peso (Almoço no Local)",
    desc: "Buffet à vontade com comidas caseiras, saladas, acompanhamentos e carnes na brasa.",
    priceLabel: "Consultar valor",
  },
  {
    id: "frango-inteiro",
    cat: "churrasco",
    name: "Frangão na Brasa Completo",
    desc: "Assado lentamente na brasa com tempero da casa, acompanha farofa crocante e vinagrete.",
    tag: "Tradicional",
    priceLabel: "Consultar valor do dia",
  },
  {
    id: "churrasco-picanha",
    cat: "churrasco",
    name: "Churrasco na Brasa (Picanha / Maminha / Carne do Sol)",
    desc: "Cortes selecionados feitos na hora na brasa para comer no local ou levar.",
    priceLabel: "Consultar corte",
  },
  {
    id: "pizza-calabresa",
    cat: "pizzas",
    name: "Pizza Calabresa Acebolada (G)",
    desc: "Massa artesanal aberta na hora, molho de tomate temperado, mussarela, calabresa fatiada e orégano.",
    tag: "Mais pedida",
    priceLabel: "8 fatias · Consultar",
  },
  {
    id: "pastel-calzone",
    cat: "pizzas",
    name: "Pastelão / Calzone Recheado na Hora",
    desc: "Massa crocante dourada com recheio generoso de carne, frango com catupiry ou queijo.",
    tag: "Bar & Petisco",
    priceLabel: "Consultar sabor",
  },
  {
    id: "pizza-frango-catupiry",
    cat: "pizzas",
    name: "Pizza Frango com Catupiry (G)",
    desc: "Frango desfiado temperado na casa coberto com requeijão cremoso e mussarela gratinada.",
    priceLabel: "8 fatias · Consultar",
  },
  {
    id: "cerveja-drinks",
    cat: "bebidas",
    name: "Cerveja Gelada, Drinks & Refrigerantes",
    desc: "Balde de cerveja trincando, refrigerante 2L, água e sucos naturais da fruta no bar.",
    priceLabel: "Consultar opções",
  },
  {
    id: "society-piscina",
    cat: "lazer",
    name: "Horário no Campo Society + Piscina",
    desc: "Reserve o campo society com os amigos e aproveite a área de lazer com piscina e bar completo.",
    tag: "Society & Piscina",
    priceLabel: "Agendar horário",
  },
  {
    id: "aluguel-eventos",
    cat: "lazer",
    name: "Aluguel do Espaço para Eventos & Aniversários",
    desc: "Estrutura completa com piscina, mesas cobertas, bar e cozinha para festas e confraternizações.",
    tag: "Eventos",
    priceLabel: "Solicitar orçamento",
  },
];

const WA_DISPLAY = "(85) 9 8768-9913";
const WA_NUMBER = "5585987689913";
const PHONE_FIXO = "(85) 3334-0944";
const INSTAGRAM_URL = "https://www.instagram.com/society_club_dom_bettos/";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=FRANGAO+E+PIZZARIA+DOM+BETTOS+CHANCELER+EDSON+QUEIROZ+3113+RIO+NOVO+Cascavel+CE";

function DomBettosLogo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const isLg = size === "lg";
  return (
    <div className={`inline-flex items-center ${isLg ? "gap-3.5" : "gap-2.5"}`}>
      {/* Recriação fiel do avatar do @society_club_dom_bettos:
          círculo branco, mancha amarela inclinada, DOM com bola no "O",
          "Bettos" em pincel e "Restaurante e Society" embaixo */}
      <svg
        viewBox="0 0 100 100"
        className={
          isLg
            ? "h-28 w-28 sm:h-36 sm:w-36 shrink-0 drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            : "h-14 w-14 shrink-0 drop-shadow-sm"
        }
        role="img"
        aria-label="Logo Dom Bettos Restaurante e Society"
      >
        <circle cx="50" cy="50" r="49" fill="#FFFFFF" stroke="#E4E4E7" strokeWidth="1" />
        <g transform="rotate(-9 50 54)">
          <path
            d="M8 56c1-12 14-22 34-24 18-2 38 0 48 9 6 6 4 15-4 20-12 8-34 10-52 8C17 67 7 64 8 56z"
            fill="#F7D21A"
          />
        </g>
        {/* DOM com bola de futebol no O */}
        <text x="36" y="32" fill="#111111" fontSize="15" fontWeight="900" fontFamily="system-ui, sans-serif" textAnchor="middle">D</text>
        <circle cx="50" cy="26.6" r="6.4" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
        <polygon points="50,23.4 52.9,25.5 51.8,28.9 48.2,28.9 47.1,25.5" fill="#111111" />
        <path d="M50 23.4V20.4M52.9 25.5l2.9-1M47.1 25.5l-2.9-1M51.8 28.9l1.8 2.4M48.2 28.9l-1.8 2.4" stroke="#111111" strokeWidth="1" />
        <text x="64.5" y="32" fill="#111111" fontSize="15" fontWeight="900" fontFamily="system-ui, sans-serif" textAnchor="middle">M</text>
        {/* Bettos em pincel */}
        <text
          x="50"
          y="61"
          fill="#111111"
          fontSize="30"
          textAnchor="middle"
          transform="rotate(-9 50 56)"
          style={{ fontFamily: brush.style.fontFamily }}
        >
          Bettos
        </text>
        <text
          x="53"
          y="71"
          fill="#111111"
          fontSize="5.2"
          fontWeight="600"
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
          transform="rotate(-9 50 56)"
        >
          Restaurante e Society
        </text>
      </svg>

      {!isLg && (
        <p className="hidden sm:block text-[11px] font-bold uppercase tracking-[0.14em] text-[#52525B] leading-tight">
          Restaurante · Society
          <br />
          Piscina · Delivery
        </p>
      )}
    </div>
  );
}

export default function DomBettosClient() {
  const [cat, setCat] = useState<Category>("todos");
  const [cart, setCart] = useState<Record<string, number>>({
    "marmita-dia": 1,
    "frango-inteiro": 1,
  });
  const [clienteNome, setClienteNome] = useState("");
  const [modoEntrega, setModoEntrega] = useState<"entrega" | "retirada">("entrega");
  const [enderecoEntrega, setEnderecoEntrega] = useState("");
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

  const whatsappOrderUrl = useMemo(() => {
    const linhasItens =
      selectedList.length > 0
        ? selectedList.map((i) => `• ${i.qty}x ${i.name}`).join("\n")
        : "• Quero ver o cardápio e valores de hoje";

    const entregaTxt =
      modoEntrega === "retirada"
        ? "No local / Retirada (Av. Chanceler Edson Queiroz, 3113)"
        : `Delivery em Cascavel${enderecoEntrega.trim() ? `: ${enderecoEntrega.trim()}` : " (informar endereço)"}`;

    const msg = [
      "Olá *Dom Bettos* (Restaurante, Society & Piscina)! Quero fazer um pedido / reserva:",
      clienteNome.trim() ? `*Cliente:* ${clienteNome.trim()}` : "",
      "",
      "*Itens:*",
      linhasItens,
      "",
      `*Modalidade:* ${entregaTxt}`,
      observacao.trim() ? `*Obs:* ${observacao.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [clienteNome, enderecoEntrega, modoEntrega, observacao, selectedList]);

  return (
    <div
      style={{ fontFamily: "var(--font-sans), system-ui, sans-serif" }}
      className="min-h-screen bg-[#FAFAFA] text-[#111111] selection:bg-[#F5D000] selection:text-[#111111]"
    >
      <header className="sticky top-0 z-40 h-[72px] border-b border-[#E4E4E7] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5">
          <DomBettosLogo size="sm" />

          <div className="flex items-center gap-2.5">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111] transition sm:inline-flex no-underline whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#111111]" />
              @society_club_dom_bettos
            </a>
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5D000] px-4 py-2 text-xs font-extrabold text-[#111111] hover:bg-[#E5C100] active:scale-[0.98] transition no-underline whitespace-nowrap border border-[#111111]/15"
            >
              <MessageCircle className="h-4 w-4" />
              Pedir no WhatsApp {totalItems > 0 ? `(${totalItems})` : ""}
            </a>
          </div>
        </div>
      </header>

      {/* 1. HERO FULL-BLEED — FOTO EM LARGURA TOTAL NA PRIMEIRA DOBRA */}
      <section className="relative w-full min-h-[calc(100svh-72px)] flex items-end sm:items-center overflow-hidden border-b border-[#E4E4E7] bg-[#111111]">
        <img
          src="/dombettos/hero-frangao.jpg"
          alt="Frangão na brasa e comida caseira do Dom Bettos Restaurante e Society em Cascavel"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/55 to-black/30 sm:bg-gradient-to-r sm:from-black/88 sm:via-black/55 sm:to-black/20"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
          <div className="max-w-2xl">
            <div className="mb-6">
              <DomBettosLogo size="lg" />
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5D000]/50 bg-black/60 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold text-[#F5D000]">
              <Star className="h-3.5 w-3.5 fill-[#F5D000] text-[#F5D000]" />
              4,3 ★ (536 avaliações) · Restaurante, Marmitaria, Society &amp; Piscina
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
              Marmitaria, bar, churrasco e lazer completo em Cascavel.
            </h1>

            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-white/90 sm:text-lg">
              Do almoço caseiro e delivery de marmitas ao frangão na brasa, pizza, piscina e campo society — peça ou reserve direto no WhatsApp.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#cardapio"
                className="inline-flex items-center gap-2 rounded-full bg-[#F5D000] px-7 py-3.5 text-sm font-extrabold text-[#111111] hover:bg-[#E5C100] active:scale-[0.98] transition no-underline whitespace-nowrap shadow-lg"
              >
                Montar Pedido / Reserva
                <ShoppingBag className="h-4 w-4" />
              </a>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/50 backdrop-blur-sm px-6 py-3.5 text-sm font-bold text-white hover:bg-black/75 transition no-underline whitespace-nowrap"
              >
                <Navigation className="h-4 w-4 text-[#F5D000]" />
                Como Chegar
              </a>
            </div>

            <div className="mt-8 inline-flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-white/15 bg-black/55 backdrop-blur-sm px-4 py-3 text-xs text-white/90">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Phone className="h-3.5 w-3.5 text-[#F5D000]" />
                WhatsApp: {WA_DISPLAY} · Fixo: {PHONE_FIXO}
              </span>
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <Clock className="h-3.5 w-3.5 text-[#F5D000]" />
                Seg–Sáb até 00h/02h · Qua 07h–14h · Dom 07h–11h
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
                catId: "marmitaria" as const,
                img: "/dombettos/prato-almoco.jpg",
                title: "Marmitaria & Almoço Caseiro",
                desc: "Pratos regionais, carne do sol, baião de dois e marmitas no delivery.",
              },
              {
                catId: "churrasco" as const,
                img: "/dombettos/hero-frangao.jpg",
                title: "Frangão & Churrasco na Brasa",
                desc: "Frangão temperado, picanha, maminha e acompanhamentos feitos na hora.",
              },
              {
                catId: "pizzas" as const,
                img: "/dombettos/pizza-calabresa.jpg",
                title: "Pizzas, Pastelões & Bar",
                desc: "Pizzas artesanais, calzones recheados, cerveja gelada e espaço society.",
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
                  <h3 className="text-base font-bold text-[#111111]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B]">{card.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 2. CARDÁPIO INTERATIVO + RESERVA SOCIETY/EVENTOS DIRETO NO WHATSAPP */}
      <section id="cardapio" className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="flex flex-col gap-5 border-b border-[#E4E4E7] pb-6">
          <h2
            style={{ fontFamily: "var(--font-display), sans-serif" }}
            className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl"
          >
            Escolha seus itens ou reserve seu horário
          </h2>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "todos", label: "Tudo" },
                { id: "marmitaria", label: "Marmitaria & Almoço" },
                { id: "churrasco", label: "Frangão & Churrasco" },
                { id: "pizzas", label: "Pizzas & Pastelões" },
                { id: "bebidas", label: "Bar & Bebidas" },
                { id: "lazer", label: "Society, Piscina & Eventos" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCat(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  cat === tab.id
                    ? "bg-[#111111] text-[#F5D000]"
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
                      ? "border-[#111111] bg-white shadow-sm"
                      : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-[#111111]">{item.name}</h3>
                      {item.tag && (
                        <span className="shrink-0 rounded-full bg-[#FEF9C3] border border-[#F5D000]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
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
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F5D000] px-3.5 text-xs font-extrabold text-[#111111] hover:bg-[#E5C100] active:scale-[0.98] cursor-pointer"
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
              Seu Pedido ({totalItems})
            </h3>

            {selectedList.length === 0 ? (
              <p className="mt-3 text-sm text-[#52525B]">
                Adicione itens ao lado ou clique abaixo para pedir o cardápio atualizado ou agendar Society/Piscina no WhatsApp.
              </p>
            ) : (
              <ul className="mt-4 space-y-2 border-b border-[#F4F4F5] pb-4">
                {selectedList.map((it) => (
                  <li key={it.id} className="flex items-center justify-between text-sm">
                    <span className="text-[#111111]">
                      <strong className="bg-[#FEF9C3] px-1.5 py-0.5 rounded text-[#111111]">{it.qty}x</strong>{" "}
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
                <label htmlFor="dom-nome" className="block text-xs font-bold text-[#111111]">
                  Seu nome
                </label>
                <input
                  id="dom-nome"
                  type="text"
                  value={clienteNome}
                  onChange={(e) => setClienteNome(e.target.value)}
                  placeholder="Ex: Maria / João"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setModoEntrega("entrega")}
                  className={`rounded-full py-2.5 text-xs font-bold cursor-pointer transition ${
                    modoEntrega === "entrega"
                      ? "bg-[#111111] text-[#F5D000]"
                      : "border border-[#D4D4D8] bg-[#FAFAFA] text-[#3F3F46]"
                  }`}
                >
                  Delivery em Cascavel
                </button>
                <button
                  type="button"
                  onClick={() => setModoEntrega("retirada")}
                  className={`rounded-full py-2.5 text-xs font-bold cursor-pointer transition ${
                    modoEntrega === "retirada"
                      ? "bg-[#111111] text-[#F5D000]"
                      : "border border-[#D4D4D8] bg-[#FAFAFA] text-[#3F3F46]"
                  }`}
                >
                  No Local / Retirar
                </button>
              </div>

              {modoEntrega === "entrega" && (
                <div>
                  <label htmlFor="dom-end" className="block text-xs font-bold text-[#111111]">
                    Endereço / Ponto de referência
                  </label>
                  <input
                    id="dom-end"
                    type="text"
                    value={enderecoEntrega}
                    onChange={(e) => setEnderecoEntrega(e.target.value)}
                    placeholder="Rua, número e bairro"
                    className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#111111] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="dom-obs" className="block text-xs font-bold text-[#111111]">
                  Observações (opcional)
                </label>
                <input
                  id="dom-obs"
                  type="text"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex: bem passado, horário do society, troco"
                  className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#71717A] focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>

            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#F5D000] px-6 py-3.5 text-sm font-extrabold text-[#111111] hover:bg-[#E5C100] active:scale-[0.98] transition no-underline border border-[#111111]/15"
            >
              <MessageCircle className="h-5 w-5" />
              Enviar no WhatsApp ({WA_DISPLAY})
            </a>
          </aside>
        </div>
      </section>

      <footer className="border-t border-[#E4E4E7] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#111111]">
              <ShieldCheck className="h-4 w-4 text-[#111111]" />
              Dom Bettos Restaurante e Society · José Aurilo Bento de Sousa
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              CNPJ 08.886.238/0001-78 · Av. Chanceler Edson Queiroz, 3113 — Centro/Rio Novo, Cascavel/CE · @society_club_dom_bettos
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
