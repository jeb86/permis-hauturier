import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tarifs" };

export default function TarifsPage() {
  return (
    <section className="page-section">
      <div className="container narrow-top">
        <span className="eyebrow">Offres</span>
        <h1>Une partie gratuite, une préparation complète à venir</h1>
        <p className="lead">Les tarifs ne sont pas encore arrêtés. La structure est néanmoins prête pour distinguer les contenus ouverts et l'offre complète.</p>
        <div className="pricing-grid">
          <article className="price-card"><span className="mini-label">Découverte</span><h2>Gratuit</h2><ul><li>Accès aux articles</li><li>Premiers cours</li><li>Exercices de découverte</li></ul><button className="button button-secondary" disabled>Disponible à l'ouverture</button></article>
          <article className="price-card featured"><span className="mini-label">Préparation complète</span><h2>Tarif à définir</h2><ul><li>Cours complets</li><li>Exercices corrigés</li><li>Examens blancs</li><li>Suivi de progression</li></ul><button className="button" disabled>Bientôt</button></article>
        </div>
      </div>
    </section>
  );
}
