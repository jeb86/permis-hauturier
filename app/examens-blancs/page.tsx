import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Examens blancs en préparation", robots: { index: false, follow: false } };
export default function Page() { return <section className="page-section"><div className="container article"><h1>Examens blancs en préparation</h1><p className="lead">La banque de sujets et de corrections est en cours de rédaction. En attendant, vous pouvez travailler les premiers exercices gratuits.</p><Link className="button" href="/exercices/">Voir les exercices gratuits</Link></div></section>; }
