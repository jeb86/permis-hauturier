import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Permis hauturier en candidat libre : inscription, examen et barème",
  description: "Comment passer l'extension hauturière en candidat libre : démarches, prérequis, durée, carte marine, marées et barème de réussite.",
  alternates: { canonical: "/permis-hauturier-candidat-libre/" },
};
export default function Guide() {
  return <section className="page-section"><article className="container article">
    <span className="eyebrow">Préparer son examen</span><h1>Passer le permis hauturier en candidat libre</h1>
    <p className="lead">L'extension hauturière du permis plaisance permet d'aller au-delà des limites de l'option côtière. Il est possible de préparer et de présenter cette extension en candidat libre.</p>
    <div className="facts"><div><strong>1 h 30</strong><span>Durée de l'épreuve</span></div><div><strong>10/20</strong><span>Minimum au total</span></div><div><strong>7/12</strong><span>Minimum sur la carte</span></div></div>
    <h2>1. Vérifier son éligibilité</h2><p>Il faut détenir l'option côtière du permis plaisance ou un titre antérieur admis par la réglementation. L'extension ne nécessite pas de nouveau certificat médical dans la procédure habituelle. Vérifiez votre situation auprès du service instructeur si vous possédez un ancien titre.</p>
    <h2>2. Déposer son dossier</h2><p>Pour une inscription en candidat libre, contactez le service des affaires maritimes compétent selon votre domicile. Préparez le formulaire de demande d'inscription à l'extension hauturière et les justificatifs indiqués par le service. Le droit d'inscription à l'épreuve est un timbre fiscal de 38 €, selon les informations officielles consultées.</p>
    <p><a className="inline-link" href="https://www.service-public.gouv.fr/particuliers/vosdroits/R18914">Consulter le formulaire officiel</a>.</p>
    <h2>3. Connaître le barème</h2><p>L'épreuve théorique de navigation dure une heure trente. Le barème est réparti comme suit :</p>
    <table className="exam-table"><caption>Répartition des 20 points</caption><thead><tr><th scope="col">Domaine</th><th scope="col">Points</th></tr></thead><tbody><tr><td>Navigation sur carte</td><td>12</td></tr><tr><td>Calcul de marée</td><td>4</td></tr><tr><td>Aides électroniques à la navigation</td><td>1</td></tr><tr><td>Météorologie</td><td>2</td></tr><tr><td>Sécurité</td><td>1</td></tr></tbody></table>
    <p>Pour réussir, il faut obtenir au moins 10 points sur 20, dont au moins 7 points sur 12 à l'épreuve de carte.</p>
    <h2>4. Préparer son matériel et sa méthode</h2><p>Entraînez-vous sur la carte d'examen SHOM 9999, avec votre règle de navigation, votre compas à pointes sèches et des instruments conformes aux consignes d'examen. La carte officielle n'est pas reproduite ici. Apprenez d'abord à lire une position et une distance, puis à tracer et corriger une route et à calculer l'effet du courant et de la marée.</p>
    <div className="button-row"><Link className="button" href="/cours/">Le premier cours</Link><Link className="button button-outline" href="/exercices/">Exercices gratuits</Link></div>
    <aside className="source-note"><h2>Sources officielles</h2><ul><li><a href="https://www.mer.gouv.fr/le-permis-plaisance-permis-de-conduire-les-bateaux-de-plaisance-moteur">Ministère chargé de la mer — permis plaisance</a></li><li><a href="https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000428843/2026-07-24">Arrêté relatif au permis plaisance — article 4</a></li><li><a href="https://www.service-public.gouv.fr/particuliers/vosdroits/R18914">Service Public — formulaire d'inscription</a></li></ul><p>Informations vérifiées le 26 décembre 2026. Vérifiez les conditions et le tarif au moment de votre inscription.</p></aside>
  </article></section>;
}
