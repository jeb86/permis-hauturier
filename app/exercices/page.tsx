import type { Metadata } from "next";
import Link from "next/link";
import { ExerciseQuiz } from "../../components/ExerciseQuiz";
export const metadata: Metadata = { title: "Exercices corrigés de navigation hauturière", description: "Trois exercices gratuits interactifs : temps de navigation, nœuds, milles nautiques et route vraie.", alternates: { canonical: "/exercices/" } };
export default function Exercises() {
  return <section className="page-section"><div className="container article"><span className="eyebrow">Entraînement gratuit</span><h1>Calculez vos premières routes et durées.</h1><p className="lead">Trois exercices pour vérifier les bases. Chaque réponse déclenche une correction expliquée. Aucun compte n'est nécessaire et vos réponses ne sont pas enregistrées.</p><ExerciseQuiz showAccount={process.env.PHN_CANDIDATE_PREVIEW==="1" && process.env.PHN_PUBLIC_SITE!=="1"}/><p><Link className="inline-link" href="/cours/">Revoir le cours</Link></p></div></section>;
}
