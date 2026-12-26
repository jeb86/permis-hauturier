import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Cours de navigation hauturière : distances, vitesse et routes",
  description: "Premier cours gratuit : mille nautique, latitude, vitesse en nœuds, durée et route vraie.",
  alternates: { canonical: "/cours/" },
};
export default function Course() {
  return <section className="page-section"><article className="container article">
    <span className="eyebrow">Cours gratuit · Les bases</span><h1>Distances, vitesse et routes sur la carte marine</h1>
    <p className="lead">Avant de tracer des routes complexes, maîtrisez les unités et les trois grandeurs qui permettent de raisonner en navigation.</p>
    <h2>Le mille nautique</h2><p>Un mille nautique vaut exactement 1 852 mètres. À l'échelle d'un exercice sur une carte de Mercator, une minute de latitude correspond approximativement à un mille nautique. Mesurez donc les distances sur l'échelle des latitudes, à proximité de la zone de travail, et non sur les longitudes.</p>
    <div className="formula">1 mille nautique = 1 852 m</div>
    <h2>Le nœud</h2><p>Un nœud est une vitesse d'un mille nautique par heure. Un bateau avançant à 6 nœuds parcourt 6 milles en une heure si sa vitesse sur le fond reste constante.</p>
    <div className="formula">distance (M) = vitesse (nd) × durée (h)</div>
    <h2>Calculer sa durée</h2><p>Pour parcourir 15 milles à 6 nœuds : divisez 15 par 6. Vous obtenez 2,5 heures, soit 2 heures et 30 minutes. Ne confondez pas les décimales d'heure et les minutes.</p>
    <h2>Lire une route vraie</h2><p>La route vraie est la direction suivie par rapport au nord vrai, mesurée dans le sens des aiguilles d'une montre : 000° pour le nord, 090° pour l'est, 180° pour le sud et 270° pour l'ouest. Elle se distingue du cap du bateau lorsque le vent ou le courant l'écartent de sa route.</p>
    <p>La leçon suivante approfondira le tracé à la règle de Cras et les conversions de cap et de route.</p>
    <Link className="button" href="/exercices/">Vérifier mes acquis</Link>
  </article></section>;
}
