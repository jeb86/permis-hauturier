import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://permis-hauturier.net"),
  title: {
    default: "Permis Hauturier — Cours, exercices et examens blancs",
    template: "%s | Permis Hauturier",
  },
  description: "Préparez le permis plaisance extension hauturière avec des cours structurés, exercices corrigés et examens blancs.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
