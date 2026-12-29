import Candidate from "../../components/Candidate";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: process.env.PHN_CANDIDATE_PREVIEW==="1" && process.env.PHN_PUBLIC_SITE!=="1" ? "Connexion" : "Connexion à venir", robots: { index: false, follow: false } };
export default function Page() { if(process.env.PHN_CANDIDATE_PREVIEW==="1" && process.env.PHN_PUBLIC_SITE!=="1") return <Candidate/>; return <section className="page-section"><div className="container article"><h1>Connexion à venir</h1><p className="lead">Les comptes candidats seront ouverts après les tests de sécurité. Aucune inscription n’est possible pour le moment.</p><Link className="button" href="/exercices/">Voir les exercices gratuits</Link></div></section>; }
