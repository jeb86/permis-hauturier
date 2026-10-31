import type { Metadata } from "next";

export const metadata: Metadata = { title: "Examens blancs" };

export default function ExamensPage() {
  return (
    <section className="page-section">
      <div className="container narrow-top">
        <span className="eyebrow">Mise en situation</span>
        <h1>Examens blancs</h1>
        <p className="lead">Des sujets complets permettront de vérifier les acquis, de travailler en temps limité et d'identifier les chapitres à reprendre.</p>
        <div className="exam-card">
          <div><span className="mini-label">Exemple de parcours</span><h2>Examen blanc n° 1</h2></div>
          <dl><div><dt>Durée</dt><dd>À définir</dd></div><div><dt>Thèmes</dt><dd>Carte · marées · navigation · météo</dd></div><div><dt>Correction</dt><dd>Détaillée</dd></div></dl>
          <button className="button" disabled>Disponible prochainement</button>
        </div>
      </div>
    </section>
  );
}
