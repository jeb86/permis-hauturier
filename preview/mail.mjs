export async function confirmMail(env,email,link,transport=fetch,kind="verification"){
 const url=new URL(link);
 const token=url.searchParams.get("token");
 const reset=kind==="reset";
 const validTarget=reset?url.pathname==="/connexion/"&&url.searchParams.get("reset")==="1"&&url.searchParams.getAll("reset").length===1:
   kind==="verification"&&url.pathname==="/api/auth/verify-email"&&url.searchParams.get("callbackURL")===env.ORIGIN+"/connexion/";
 if(!env.TEST_EMAILS?.split(",").includes(email)||email.endsWith(".test")||
    url.origin!==env.ORIGIN||url.hash||!validTarget||!token||!/^[-A-Za-z0-9._]+$/.test(token)||token.length>4096||url.searchParams.getAll("token").length!==1)throw Error("MAIL_LINK");
 const subject=reset?"Permis Hauturier — Réinitialisez votre mot de passe":"Permis Hauturier — Confirmez votre adresse e-mail";
 const text=["Bonjour,",reset?"Pour choisir un nouveau mot de passe de votre espace candidat Permis Hauturier, ouvrez ce lien :":"Pour confirmer votre adresse et accéder à votre espace candidat Permis Hauturier, ouvrez ce lien :",link,
   "Ce lien est valable une heure. Si vous n’avez pas fait cette demande, ignorez ce message.","Permis Hauturier · Préproduction privée"].join("\n\n");
 if(env.MAIL_PROVIDER==="cloudflare"){
   const destinations=env.CF_TEST_EMAIL?.split(",")??[];
   if(env.STAGE!=="preview"||env.ORIGIN!=="https://phn-v03-preview.battmann.workers.dev"||
      !env.EMAIL||destinations.length>2||!destinations.includes(email)||!email||/[\s,;]/.test(email))throw Error("MAIL_CONFIG");
   const result=await env.EMAIL.send({from:"formation@battmann.workers.dev",to:email,
     subject,text});
   if(!result?.messageId)throw Error("MAIL_RESPONSE");
   return;
 }
 if((env.MAIL_PROVIDER&&env.MAIL_PROVIDER!=="resend")||!env.MAIL_KEY||!env.MAIL_FROM)throw Error("Mail unavailable");
 const r=await transport("https://api.resend.com/emails",{method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),headers:{authorization:"Bearer "+env.MAIL_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[email],subject,text})});
 if(!r.ok||!(await r.json()).id)throw Error("Mail refused");
}
