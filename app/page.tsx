import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <>
    <section className="hero"><div className="container hero-grid">
      <div>
        <span className="eyebrow">Navigation · Formation en ligne</span>
        <h1>Préparez le permis hauturier en candidat libre.</h1>
        <p className="hero-copy">Comprendre la carte marine, maîtriser les marées et apprendre à calculer ses routes. Avancez à votre rythme, avec une méthode concrète et progressive.</p>
        <div className="button-row"><Link className="button" href="/permis-hauturier-candidat-libre/">Le guide du candidat</Link><Link className="button button-outline" href="/exercices/">Essayer les exercices</Link></div>
        <p className="hero-proof">Le parcours complet est en préparation. Aucun achat ni compte ouvert pour le moment.</p>
      </div>
      <div className="nav-card">
        <div className="mini-label">Exemple pédagogique · schéma non destiné à la navigation</div>
        <div className="training-chart" role="img" aria-label="Sur un quadrillage, une route vers l'est relie le point A au point B, à 12 milles nautiques.">
          <span className="chart-north">N ↑</span><span className="chart-distance">12 milles</span>
          <div className="training-line"><span>A</span><span>B</span></div>
          <span className="chart-course">Route : 090°</span>
        </div>
        <div className="exercise-summary"><strong>À 6 nœuds, combien de temps faut-il ?</strong><p>Un calcul simple, un raisonnement essentiel. <Link className="inline-link" href="/exercices/">Faire l'exercice</Link>.</p></div>
      </div>
    </div></section>
    <section className="section"><div className="container"><div className="section-title"><h2>Les trois étapes de votre préparation</h2></div>
      <div className="three-columns">
        <div><h3>Comprendre l'examen</h3><p>Conditions, inscription, barème et matériel : commencez par le cadre officiel.</p><Link className="inline-link" href="/permis-hauturier-candidat-libre/">Lire le guide</Link></div>
        <div><h3>Apprendre la méthode</h3><p>Retrouvez les notions fondamentales et des exemples expliqués pas à pas.</p><Link className="inline-link" href="/cours/">Commencer les cours</Link></div>
        <div><h3>S'entraîner</h3><p>Vérifiez votre compréhension avec des exercices et leur correction immédiate.</p><Link className="inline-link" href="/exercices/">S'exercer</Link></div>
      </div>
    </div></section>
  </>;
}
