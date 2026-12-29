"use client";
import { useState, useEffect } from "react";
import { navigationMinutes, normalizeHeading } from "../lib/navigation";

const questions = [
  { question: "Vous parcourrez 12 milles à une vitesse sur le fond constante de 6 nœuds. Quelle est la durée du trajet ?", choices: ["1 h", "2 h", "3 h", "6 h"], correct: 1, explanation: `12 ÷ 6 = ${navigationMinutes(12, 6) / 60} heures.` },
  { question: "Vous mesurez une distance de 15 milles et avancez à 6 nœuds. Convertissez la durée en heures et minutes.", choices: ["2 h 15", "2 h 30", "2 h 50", "3 h"], correct: 1, explanation: `15 ÷ 6 = 2,5 heures, soit ${navigationMinutes(15, 6)} minutes. Une demi-heure vaut 30 minutes.` },
  { question: "Vous faites route vraie au 350° puis tournez de 20° vers tribord. Quelle est votre nouvelle route ?", choices: ["330°", "350°", "010°", "020°"], correct: 2, explanation: `350 + 20 = 370°. Après un tour complet de 360°, la route normalisée est ${String(normalizeHeading(370)).padStart(3, "0")}°.` },
];
export function ExerciseQuiz({showAccount=false}:{showAccount?:boolean}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.correct).length;
  return <div>
    <p className="quiz-progress" role="status">{answered} / {questions.length} exercices traités · {score} bonne{score !== 1 ? "s" : ""} réponse{score !== 1 ? "s" : ""}</p>
    {questions.map((q, i) => {
      const selection = answers[i]; const done = selection !== undefined;
      return <section key={i} className="sample-exercise">
        <div className="exercise-head"><span>Exercice {i + 1}</span><span>Application du cours</span></div>
        <h2>{q.question}</h2>
        <div className="answers" role="group" aria-label={`Réponses à l'exercice ${i + 1}`}>
          {q.choices.map((choice, j) => <button key={choice} type="button" aria-pressed={selection === j} className={done && j === q.correct ? "correct" : done && selection === j ? "incorrect" : ""} onClick={() => setAnswers(a => ({...a, [i]: j}))}>{choice}</button>)}
        </div>
        <div aria-live="polite">{done && <p className={selection === q.correct ? "feedback good" : "feedback"}><strong>{selection === q.correct ? "Bonne réponse." : "Pas tout à fait."}</strong> {q.explanation}</p>}</div>
      </section>;
    })}
    {showAccount && answered===questions.length && <QuizAccount />}
    {answered > 0 && <button className="button button-outline reset-quiz" type="button" onClick={() => setAnswers({})}>Recommencer</button>}
  </div>;
}

function QuizAccount() {
  const [status,setStatus] = useState("unknown");
  useEffect(()=>{
    let controller: AbortController | undefined;
    async function check() {
      controller?.abort();
      controller = new AbortController();
      const {signal} = controller;
      setStatus("unknown");
      try {
        const response = await fetch("/api/me",{cache:"no-store",signal});
        if (!signal.aborted && response.headers.get("content-type")?.includes("application/json")) {
          if (response.status===401) setStatus("guest");
          if (response.status===200) setStatus("member");
        }
      } catch { /* Si la session est incertaine, proposer la connexion. */ }
    }
    void check();
    window.addEventListener("focus",check);
    window.addEventListener("pageshow",check);
    return ()=>{
      controller?.abort();
      window.removeEventListener("focus",check);
      window.removeEventListener("pageshow",check);
    };
  },[]);
  return <p aria-live="polite">{status==="guest"
    ? <a className="button" href="/connexion/?inscription=1">Créer mon compte</a>
    : status==="member" ? <a className="button" href="/espace-candidat/">Accéder à mon espace</a>
    : <a className="button" href="/connexion/">Vérifier ma connexion</a>}</p>;
}
