import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Offre de formation en préparation", robots: { index: false, follow: false } };
export default function Page() { return <section className="page-section"><div className="container article"><h1>Offre de formation en préparation</h1><p className="lead">Le programme complet et ses conditions de vente seront publiés avant l’ouverture des inscriptions. Aucun paiement n’est proposé actuellement.</p><Link className="button" href="/exercices/">Voir les exercices gratuits</Link></div></section>; }
