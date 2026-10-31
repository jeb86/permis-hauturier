import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong>permis-hauturier.net</strong>
          <p>Une préparation structurée au permis plaisance extension hauturière.</p>
        </div>
        <div className="footer-links">
          <Link href="/cours">Cours</Link>
          <Link href="/exercices">Exercices</Link>
          <Link href="/examens-blancs">Examens blancs</Link>
          <Link href="/tarifs">Tarifs</Link>
        </div>
      </div>
    </footer>
  );
}
