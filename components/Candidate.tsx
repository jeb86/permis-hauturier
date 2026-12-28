"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
type Lesson={title:string;text:string;completed:boolean};
async function call(path:string,body?:object){
 const response=await fetch("/api/"+path,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 if(response.status===502){
   const code=(await response.json().catch(()=>null))?.code;
   if(typeof code==="string"&&/^(MAIL_|E_)[A-Z_]{2,45}$/.test(code))throw new Error("502 "+code);
 }
 if(!response.ok)throw new Error(String(response.status));
 return response.json();
}
export default function Candidate(){
 const [step,setStep]=useState("loading"),[note,setNote]=useState(""),[busy,setBusy]=useState(false);
 const [verify,setVerify]=useState("");
 const [resetToken,setResetToken]=useState("");
 const initialized=useRef(false);
 const [lesson,setLesson]=useState<Lesson|null>(null);
 async function refresh(){
  try{
   const me=await call("me");
   if(me.access){setLesson(await call("lesson"));setStep("course");setNote("")}
   else{setStep("checkout");setNote(location.search.includes("retour=1")?"Confirmation du paiement en attente. Vérifiez à nouveau dans quelques instants.":location.search.includes("annule=1")?"Paiement annulé.":"")}
  }catch(e){setLesson(null);if((e as Error).message==="401")setStep("login");else setStep("offline")}
 }
 useEffect(()=>{
  if(initialized.current)return;initialized.current=true;
  const params=new URLSearchParams(location.search);
  if(params.get("reset")==="1"){
   const token=params.get("token");
   history.replaceState(history.state,"",location.pathname);
   if(token&&/^[-A-Za-z0-9._]+$/.test(token)&&token.length<=4096){setResetToken(token);setStep("reset")}
   else{setStep("forgot");setNote("Lien invalide ou expiré. Demandez un nouveau lien.")}
   return
  }
  void refresh()
 },[]);
 async function perform(action:()=>Promise<void>){
  setBusy(true);setNote("");
  try{await action()}catch(e){setNote((e as Error).message.startsWith("502 ")? "Envoi impossible. Diagnostic de préproduction — "+(e as Error).message.slice(4):(e as Error).message==="502"?"Envoi impossible. Demandez un nouveau lien de confirmation.":(e as Error).message==="429"?"Patientez une minute avant de réessayer.":"Opération impossible. Vérifiez vos informations et réessayez.");}finally{setBusy(false)}
 }
 function recover(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);
  void perform(async()=>{
   await call("auth/request-password-reset",{email:form.get("email"),redirectTo:location.origin+"/connexion/?reset=1"});
   setNote("Si ce compte existe, consultez votre messagerie et vos indésirables pour le lien de réinitialisation.");
  });
 }
 function resetPassword(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);
  const next=form.get("password");
  if(next!==form.get("confirmation")){setNote("Les deux mots de passe doivent être identiques.");return}
  void perform(async()=>{
   try{await call("auth/reset-password",{token:resetToken,newPassword:next})}catch(e){
    if(["400","404"].includes((e as Error).message)){setResetToken("");setStep("forgot");setNote("Lien invalide ou expiré. Demandez un nouveau lien.");return}
    throw e
   }
   setResetToken("");setStep("login");setNote("Mot de passe modifié. Confirmez votre adresse si nécessaire, puis connectez-vous.");
  });
 }
 function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);
  void perform(async()=>{
   if((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="resend"){
    await call("auth/send-verification-email",{email:form.get("email"),callbackURL:location.origin+"/connexion/"});
    setNote("Si votre compte attend une confirmation, consultez votre messagerie et vos indésirables.");return
   }
   const signup=step==="signup";
   const result=await call(signup?"auth/sign-up/email":"auth/sign-in/email",{email:form.get("email"),password:form.get("password"),...(signup?{name:"Candidat test",callbackURL:location.origin+"/connexion/"}:{})});
   if(signup&&result.simulated&&new URL(result.simulated).origin===location.origin){setVerify(result.simulated);setStep("inbox");return}
   if(signup){setStep("login");setNote("Consultez votre messagerie et confirmez votre adresse avant de vous connecter.")}
   else await refresh();
  });
 }
 return <section className="page-section"><div className="container article">
 <span className="eyebrow">Préproduction privée · Aucun débit réel</span>
 <h1>{step==="signup"?"Créer mon compte":step==="login"?"Connexion":step==="forgot"?"Mot de passe oublié":step==="reset"?"Réinitialiser mon mot de passe":step==="course"?lesson?.title:"Espace candidat"}</h1>
 {step==="loading"&&<p>Vérification de la session…</p>}
 {step==="offline"&&<p>Service de test indisponible.</p>}
 {["login","signup"].includes(step)&&<form key={step} onSubmit={submit} className="auth-card">
 <label>Adresse e-mail de test<input name="email" type="email" autoComplete="email" required/></label>
 <label>Mot de passe (12 caractères minimum)<input name="password" type="password" minLength={12} autoComplete={step==="signup"?"new-password":"current-password"} required/></label>
 <button className="button" disabled={busy}>{step==="signup"?"Confirmer mon inscription":"Me connecter"}</button>
 <button type="button" className="button button-outline" disabled={busy} onClick={()=>{setStep(step==="login"?"signup":"login");setNote("")}}>{step==="login"?"Créer mon compte":"Déjà inscrit"}</button>
 <button type="submit" value="resend" formNoValidate className="button button-outline" disabled={busy}>Renvoyer le lien de confirmation</button>
 {step==="login"&&<button type="button" className="button button-outline" disabled={busy} onClick={()=>{setStep("forgot");setNote("")}}>Mot de passe oublié ?</button>}
 </form>}
 {step==="forgot"&&<form key="forgot" onSubmit={recover} className="auth-card">
 <label>Adresse e-mail de test<input name="email" type="email" autoComplete="email" required/></label>
 <button className="button" disabled={busy}>Recevoir un lien de réinitialisation</button>
 <button type="button" className="button button-outline" disabled={busy} onClick={()=>{setStep("login");setNote("")}}>Retour à la connexion</button>
 </form>}
 {step==="reset"&&<form key="reset" onSubmit={resetPassword} className="auth-card">
 <label>Nouveau mot de passe (12 caractères minimum)<input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required/></label>
 <label>Confirmer le nouveau mot de passe<input name="confirmation" type="password" minLength={12} maxLength={128} autoComplete="new-password" required/></label>
 <button className="button" disabled={busy}>Réinitialiser mon mot de passe</button>
 <button type="button" className="button button-outline" disabled={busy} onClick={()=>{setResetToken("");setStep("forgot");setNote("")}}>Demander un nouveau lien</button>
 </form>}
 {step==="checkout"&&<><p>Formation hauturière · 100 € fictifs. Utilisez exclusivement les données de test Stripe.</p><div className="button-row">
 {!location.search.includes("retour=1")&&<button className="button" disabled={busy} onClick={()=>perform(async()=>{const {url}=await call("checkout",{});if(new URL(url).origin!=="https://checkout.stripe.com")throw Error();location.assign(url)})}>Payer en mode test</button>}
 <button className="button button-outline" disabled={busy} onClick={()=>perform(refresh)}>Vérifier mon accès</button></div></>}
 {step==="course"&&lesson&&<><p className="lead">{lesson.text}</p><button className="button" disabled={busy||lesson.completed} onClick={()=>perform(async()=>{await call("progress",{completed:true});await refresh()})}>{lesson.completed?"Leçon terminée":"Marquer comme terminée"}</button></>}
 {step==="inbox"&&<><p>Boîte de test simulée · aucun courriel envoyé</p><a className="button" rel="noreferrer" href={verify}>Confirmer mon adresse de test</a></>}
 <p role="status">{note}</p>
 {["course","checkout"].includes(step)&&<button className="button button-outline" disabled={busy} onClick={()=>perform(async()=>{await call("auth/sign-out",{});setLesson(null);setStep("login")})}>Me déconnecter</button>}
 </div></section>
}
