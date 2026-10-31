import Link from "next/link";

const links = [
  ["Cours", "/cours"],
  ["Exercices", "/exercices"],
  ["Examens blancs", "/examens-blancs"],
  ["Tarifs", "/tarifs"],
] as const;

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Permis Hauturier - accueil">
          <span className="brand-mark" aria-hidden="true">PH</span>
          <span>
            <strong>Permis Hauturier</strong>
            <small>Préparation claire, progressive et pratique</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navigation principale">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>{label}</Link>
          ))}
        </nav>

        <Link className="button button-small button-outline" href="/connexion">Connexion</Link>
      </div>
    </header>
  );
}
