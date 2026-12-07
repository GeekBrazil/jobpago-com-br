import type { Metadata } from "next";
import DomBettosClient from "@/components/DomBettosClient";

export const metadata: Metadata = {
  title: "Dom Bettos · Restaurante, Marmitaria, Society & Piscina · Cascavel/CE",
  description:
    "Marmitaria e delivery, frangão na brasa, churrasco, pizzas, bar, piscina e campo society em Cascavel/CE. Peça ou reserve direto no WhatsApp (85) 9 8768-9913.",
};

export default function DomBettosPage() {
  return <DomBettosClient />;
}

