import type { Metadata } from "next";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import "./globals.css";

const production = process.env.PHN_PUBLIC_SITE === "1";
export const metadata: Metadata = {
  metadataBase: new URL("https://permis-hauturier.net"),
  title: { default: "Permis Hauturier — Préparation au permis hauturier", template: "%s | Permis Hauturier" },
  description: "Préparez l'extension hauturière : guide du candidat libre, cours de navigation et exercices corrigés.",
  robots: { index: production, follow: production },
  openGraph: { type: "website", locale: "fr_FR", siteName: "Permis Hauturier" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><a className="skip" href="#contenu">Aller au contenu</a><Header/><main id="contenu">{children}</main><Footer/></body></html>;
}
