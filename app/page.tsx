import Link from "next/link";
import { SectionTitle } from "@/components/SectionTitle";

const modules = [
  ["01", "Carte marine", "Lire une carte, repérer une position et utiliser les principaux symboles."],
  ["02", "Routes, caps et relèvements", "Passer méthodiquement d'une route vraie à un cap et exploiter un relèvement."],
  ["03", "Marées", "Comprendre les annuaires et résoudre les calculs attendus à l'examen."],
  ["04", "Courants", "Déterminer l'effet du courant sur la route et la vitesse du bateau."],
  ["05", "Météorologie", "Lire les informations utiles à une navigation hauturière."],
  ["06", "Sécurité et réglementation", "Consolider les connaissances indispensables avant l'épreuve."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">Préparation au permis hauturier</span>
            <h1>Comprendre la navigation.<br />Réussir l’examen.</h1>
            <p className="hero-copy">Une méthode progressive pour apprendre les calculs, s’entraîner avec des exercices corrigés et se tester en conditions d’examen.</p>
            <div className="button-row">
              <Link className="button" href="/cours">Commencer les cours</Link>
              <Link className="button button-secondary" href="/exercices">Voir les exercices</Link>
            </div>
            <div className="hero-proof">
              <span>✓ Progression par chapitres</span>
              <span>✓ Corrections détaillées</span>
              <span>✓ Examens blancs</span>
            </div>
          </div>
          <aside className="nav-card" aria-label="Aperçu d'un exercice de navigation">
            <span className="mini-label">Exercice type</span>
            <div className="chart-paper">
              <div className="route-line" />
              <span className="point point-a">A</span>
              <span className="point point-b">B</span>
              <span className="heading">Rv 274°</span>
            </div>
            <div className="exercise-summary">
              <strong>Déterminer le cap compas</strong>
              <p>Route vraie 274° · déclinaison −2° · déviation +1°</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Le programme" title="Avancer dans un ordre logique" text="Chaque notion sera accompagnée d'une méthode, d'exemples et d'exercices corrigés." />
          <div className="module-grid">
            {modules.map(([number, title, text]) => (
              <article className="module-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container three-columns">
          <div>
            <span className="eyebrow">1. Apprendre</span>
            <h3>Des cours qui vont à l’essentiel</h3>
            <p>Les notions sont découpées en étapes courtes avec les formules, conventions et pièges à connaître.</p>
          </div>
          <div>
            <span className="eyebrow">2. S’entraîner</span>
            <h3>Des exercices réellement corrigés</h3>
            <p>La correction explique le raisonnement, pas seulement le résultat final.</p>
          </div>
          <div>
            <span className="eyebrow">3. Se tester</span>
            <h3>Des examens blancs</h3>
            <p>Une fois les bases acquises, vous pourrez travailler en temps limité et suivre vos résultats.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta-panel">
          <div>
            <span className="eyebrow">Première étape</span>
            <h2>Commencer par maîtriser la carte marine</h2>
            <p>Le premier cours complet sera consacré aux coordonnées, distances, routes et outils de la carte.</p>
          </div>
          <Link className="button" href="/cours">Voir le programme</Link>
        </div>
      </section>
    </>
  );
}
