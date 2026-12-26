import Candidate from "../../components/Candidate";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Votre espace candidat", robots: { index: false, follow: false } };
export default function Page() { if(process.env.PHN_CANDIDATE_PREVIEW==="1" && process.env.PHN_PUBLIC_SITE!=="1") return <Candidate/>; return <section className="page-section"><div className="container article"><h1>Votre espace candidat</h1><p className="lead">Le suivi individuel est en préparation. Aucun compte ni donnée personnelle n’est collecté dans cette version.</p><Link className="button" href="/exercices/">Voir les exercices gratuits</Link></div></section>; }
