import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Connexion à venir", robots: { index: false, follow: false } };
export default function Page() { return <section className="page-section"><div className="container article"><h1>Connexion à venir</h1><p className="lead">Les comptes candidats seront ouverts après les tests de sécurité. Aucune inscription n’est possible pour le moment.</p><Link className="button" href="/exercices/">Voir les exercices gratuits</Link></div></section>; }
