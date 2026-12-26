export async function confirmMail(env,email,link,transport=fetch){
 const url=new URL(link);
 if(!env.MAIL_KEY||!env.MAIL_FROM||!env.TEST_EMAILS?.split(",").includes(email)||email.endsWith(".test")||
    url.origin!==env.ORIGIN||url.pathname!=="/api/auth/verify-email"||!url.searchParams.get("token")||
    url.searchParams.get("callbackURL")!==env.ORIGIN+"/connexion/")throw Error("Mail unavailable");
 const text=["Bonjour,","Pour confirmer votre adresse et accéder à votre espace candidat Permis Hauturier, ouvrez ce lien dans le navigateur utilisé pour votre inscription :",link,"Ce lien est valable une heure. Si vous n’avez pas demandé cette inscription, ignorez ce message.","Permis Hauturier · Préproduction privée"].join("\n\n");
 const r=await transport("https://api.resend.com/emails",{method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),headers:{authorization:"Bearer "+env.MAIL_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[email],subject:"Permis Hauturier — Confirmez votre adresse e-mail",text})});
 if(!r.ok||!(await r.json()).id)throw Error("Mail refused");
}
