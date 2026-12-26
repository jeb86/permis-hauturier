import Link from "next/link";
const links = [["Guide du candidat", "/permis-hauturier-candidat-libre/"], ["Cours", "/cours/"], ["Exercices", "/exercices/"]] as const;
export function Header() {
  return <header className="site-header"><div className="container header-inner">
    <Link href="/" className="brand" aria-label="Permis Hauturier - accueil"><span className="brand-mark" aria-hidden="true">PH</span><span><strong>Permis Hauturier</strong><small>Formation en ligne</small></span></Link>
    <nav className="main-nav" aria-label="Navigation principale">{links.map(([label,href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
  </div></header>;
}
