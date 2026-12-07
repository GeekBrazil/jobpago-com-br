import type { Metadata } from "next";
import PalhocaBeachClient from "@/components/PalhocaBeachClient";

export const metadata: Metadata = {
  title: "Picanharia Palhoça Beach · Porto das Dunas · Estrada do Beach Park",
  description:
    "Melhor Picanha Australiana Bovina, Carneiro, Suína na Chapa da região, além de sushi, vinhos e cerveja gelada em Porto das Dunas (Estrada do Beach Park). Tel: (85) 3361-7428.",
};

export default function PalhocaBeachPage() {
  return <PalhocaBeachClient />;
}

