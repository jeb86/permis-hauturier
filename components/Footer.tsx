import Link from "next/link";
export function Footer() {
  return <footer className="site-footer"><div className="container footer-grid"><div><strong>permis-hauturier.net</strong><p>Préparation au permis plaisance extension hauturière. Site indépendant, sans affiliation à l'administration.</p></div><nav className="footer-links" aria-label="Navigation de pied de page"><Link href="/permis-hauturier-candidat-libre/">Guide du candidat</Link><Link href="/cours/">Cours</Link><Link href="/exercices/">Exercices</Link></nav></div></footer>;
}
