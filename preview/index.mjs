import {api} from "./service.mjs";
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"};
const redirect=(path,cookie)=>new Response(null,{status:303,headers:{...headers,Location:path,"Set-Cookie":cookie+"; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600"}});
async function signed(value,env){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",enc.encode(env.GATE),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(value))),b=>b.toString(16).padStart(2,"0")).join("");
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(!env.ORIGIN?.startsWith("https://")||url.origin!==env.ORIGIN||env.STAGE!=="preview")return new Response(null,{status:503});
 if(url.pathname==="/api/stripe/webhook"&&request.method==="POST")return api(request,env);
 if(!env.GATE||env.GATE.length<24)return new Response(null,{status:401});
 const cookies=request.headers.get("cookie")||"";
 if(url.pathname==="/ouvrir"&&request.method==="POST"&&request.headers.get("origin")===env.ORIGIN){
   const form=await request.formData();
   if(form.get("code")===env.GATE){
     const end=String(Date.now()+3600000);
     return redirect("/connexion/","__Host-phn="+end+"."+await signed(end,env));
   }
 }
 const pass=cookies.match(/(?:^|; )__Host-phn=(\d+)\.([a-f0-9]{64})(?:;|$)/);
 if(!pass||Number(pass[1])<=Date.now()||pass[2]!==await signed(pass[1],env))
   return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Accès privé</title><form method="post" action="/ouvrir"><label>Code de préproduction <input type="password" name="code" required></label><button>Ouvrir</button></form></html>',{status:401,headers:{...headers,"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; form-action 'self'; frame-ancestors 'none'"}});
 if(url.pathname.startsWith("/api/")){
   let simulated;
   const res=await api(request,env,async(email,link)=>{
     if(email===env.TEST_EMAILS&&email.endsWith("@example.test")&&url.pathname==="/api/auth/sign-up/email"&&new URL(link).origin===env.ORIGIN){simulated=link;return}
     if(!env.MAIL_KEY||!env.MAIL_FROM)throw Error("Mail unavailable");
     const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{authorization:"Bearer "+env.MAIL_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[email],subject:"Essai Permis Hauturier — confirmation",text:"Confirmez votre adresse pour la préproduction : "+link})});
     if(!r.ok)throw Error("Mail failed");
   });
   if(simulated&&res.ok)return Response.json({simulated},{headers});
   return res;
 }
 const response=await env.ASSETS.fetch(request);
 const h=new Headers(response.headers);
 for(const [k,v] of Object.entries(headers))h.set(k,v);
 return new Response(response.body,{status:response.status,headers:h});
}};
