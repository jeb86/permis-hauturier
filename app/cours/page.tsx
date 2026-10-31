import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cours" };

const chapters = [
  ["01", "Lire la carte marine", "Coordonnées, échelles, symboles et mesures."],
  ["02", "Routes, caps et relèvements", "Rv, Cv, Cc, déclinaison, déviation et relèvements."],
  ["03", "Navigation avec courant", "Construction graphique, route fond et vitesse fond."],
  ["04", "Calculs de marée", "Hauteurs d'eau, horaires et méthode de calcul."],
  ["05", "Météorologie", "Pression, vent, fronts, bulletins et lecture pratique."],
  ["06", "Sécurité et réglementation", "Connaissances utiles à l'épreuve et à la navigation."],
];

export default function CoursPage() {
  return (
    <section className="page-section">
      <div className="container narrow-top">
        <span className="eyebrow">Cours</span>
        <h1>Le programme, chapitre par chapitre</h1>
        <p className="lead">La V1 prépare la structure des cours. Nous remplirons ensuite chaque chapitre avec le contenu pédagogique, les exemples et les exercices associés.</p>
        <div className="lesson-list">
          {chapters.map(([n, title, text]) => (
            <article className="lesson-row" key={n}>
              <span className="lesson-number">{n}</span>
              <div><h2>{title}</h2><p>{text}</p></div>
              <span className="status">À venir</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
