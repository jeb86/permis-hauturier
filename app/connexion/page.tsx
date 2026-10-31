import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <section className="page-section">
      <div className="container auth-wrap">
        <div className="auth-card">
          <span className="eyebrow">Espace candidat</span>
          <h1>Connexion</h1>
          <p>La connexion sera activée avec Supabase lors d'une prochaine étape.</p>
          <label>Adresse e-mail<input type="email" placeholder="vous@exemple.fr" disabled /></label>
          <label>Mot de passe<input type="password" placeholder="••••••••" disabled /></label>
          <button className="button" disabled>Se connecter</button>
          <Link href="/">Retour à l'accueil</Link>
        </div>
      </div>
    </section>
  );
}
