import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mapa de Apoio & Parceiros · JobPago",
  description: "Encontre postos, oficinas, hospedagem e negócios locais por município com busca por empresa, CNPJ e sócios.",
};

export default function MapaPage() {
  return (
    <main style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#090c10" }}>
      <iframe
        src="/mapa-assets/app.html?brand=jobpago"
        title="Mapa de Apoio JobPago"
        style={{ width: "100%", height: "100%", border: 0, display: "block" }}
        allow="geolocation"
      />
    </main>
  );
}

