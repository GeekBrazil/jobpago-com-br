export type TipoNegocioLocal = "Comércio Local" | "Serviço Local" | "Hospedagem Local";

export interface ComercioLocalItem {
  id: string;
  slug: string;
  nome: string;
  tipo: TipoNegocioLocal;
  categoria: string;
  cidade: string;
  descricao: string;
  siteUrl: string;
  imagemUrl?: string;
  whatsapp: string;
  instagram?: string;
  origemPortal?: string;
  verificado?: boolean;
  atualizadoEm?: number;
}

export const COMERCIOS_LOCAIS_INICIAIS: ComercioLocalItem[] = [
  {
    id: "economize",
    slug: "economize",
    nome: "Economize Moto Peças",
    tipo: "Comércio Local",
    categoria: "Moto Peças e Acessórios",
    cidade: "Cascavel, Pindoretama e Beberibe · CE",
    descricao:
      "Capacetes ASX, viseiras camaleão, pneus, troca de óleo e peças com atendimento rápido no balcão nas três unidades do litoral leste.",
    siteUrl: "https://allancandido.com/economize",
    imagemUrl: "/vitrine/economize-motopecas.webp",
    whatsapp: "5585994222029",
    instagram: "economizemotopecas",
    origemPortal: "visiteaquiraz.com.br",
    verificado: true,
  },
  {
    id: "casarosa",
    slug: "casarosa",
    nome: "Casa Rosa · Porto das Dunas",
    tipo: "Hospedagem Local",
    categoria: "Casa de Temporada",
    cidade: "Porto das Dunas · Aquiraz/CE",
    descricao:
      "Casa de temporada completa perto do Beach Park e da praia do Porto das Dunas, ideal para famílias e grupos com reserva direta.",
    siteUrl: "https://jobpago.com.br/casarosa",
    imagemUrl: "/vitrine/casarosa-real.webp",
    whatsapp: "5585994505175",
    instagram: "casarosaportodasdunas",
    origemPortal: "jobpago.com.br",
    verificado: true,
  },
];
