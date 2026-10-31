import type { Metadata } from "next";

export const metadata: Metadata = { title: "Espace candidat" };

export default function EspaceCandidatPage() {
  return (
    <section className="page-section">
      <div className="container narrow-top">
        <span className="eyebrow">Tableau de bord</span>
        <h1>Votre progression</h1>
        <p className="lead">Cet espace sera activé lors de l'intégration de l'authentification et de la base de données.</p>
        <div className="dashboard-demo">
          <div className="progress-card"><span>Progression générale</span><strong>0 %</strong><div className="progress"><i /></div></div>
          <div className="dashboard-grid"><div><strong>0</strong><span>chapitre terminé</span></div><div><strong>0</strong><span>exercice réalisé</span></div><div><strong>—</strong><span>meilleure note</span></div></div>
        </div>
      </div>
    </section>
  );
}
