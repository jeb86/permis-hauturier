import type { Metadata } from "next";

export const metadata: Metadata = { title: "Exercices" };

export default function ExercicesPage() {
  return (
    <section className="page-section">
      <div className="container narrow-top">
        <span className="eyebrow">Entraînement</span>
        <h1>Exercices corrigés</h1>
        <p className="lead">À terme, cette rubrique proposera des séries par thème et par niveau, avec correction détaillée et nouveaux jeux de données.</p>
        <div className="sample-exercise">
          <div className="exercise-head"><span>Navigation · Niveau 1</span><strong>Exercice de démonstration</strong></div>
          <h2>Quelle est la route compas ?</h2>
          <p>Route vraie : <strong>274°</strong> · déclinaison : <strong>−2°</strong> · déviation : <strong>+1°</strong></p>
          <div className="answers">
            <button disabled>271°</button><button disabled>273°</button><button disabled>275°</button><button disabled>277°</button>
          </div>
          <p className="hint">Le moteur d'exercices interactifs sera ajouté dans une étape ultérieure.</p>
        </div>
      </div>
    </section>
  );
}
