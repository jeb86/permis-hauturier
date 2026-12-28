import {confirmMail} from "./mail.mjs";
import {api} from "./service.mjs";
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"same-origin"};
const redirect=(path,cookie)=>new Response(null,{status:303,headers:{...headers,"Referrer-Policy":"strict-origin",Location:path,"Set-Cookie":cookie+"; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600"}});
// Preserve only a local confirmation or password-reset destination during private-gate login.
function privateResume(value,origin){
 if(typeof value!=="string"||value.length>8192)return "";
 try{
   const url=new URL(value,origin);
   if(url.origin!==origin||url.hash)return "";
   const token=url.searchParams.get("token");
   const callbackURL=url.searchParams.get("callbackURL");
   if(!token||!/^[-A-Za-z0-9._]+$/.test(token)||token.length>4096||url.searchParams.getAll("token").length!==1)return "";
   if(url.pathname==="/connexion/"&&url.searchParams.get("reset")==="1"&&url.searchParams.getAll("reset").length===1)
     return url.pathname+"?"+new URLSearchParams({reset:"1",token});
   if(url.pathname!=="/api/auth/verify-email"||callbackURL!==origin+"/connexion/"||
      url.searchParams.getAll("callbackURL").length!==1)return "";
   return url.pathname+"?"+new URLSearchParams({token,callbackURL});
 }catch{return ""}
}
function gateForm(resume,message=""){
 const escaped=resume.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 return '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Accès privé</title><form method="post" action="/ouvrir">'+
   (resume?'<input type="hidden" name="resume" value="'+escaped+'"><p>Ouvrez la préproduction pour poursuivre votre demande.</p>':'')+
   (message?'<p role="alert">'+message+'</p>':'')+
   '<label>Code de préproduction <input type="password" name="code" required></label><button>Ouvrir</button></form></html>';
}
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
 let resume=request.method==="GET"?privateResume(url.href,env.ORIGIN):"",message="";
 if(url.pathname==="/ouvrir"&&request.method==="POST"&&request.headers.get("origin")===env.ORIGIN){
   const form=await request.formData();
   resume=privateResume(form.get("resume"),env.ORIGIN);
   if(form.get("code")===env.GATE){
     const end=String(Date.now()+3600000);
     return redirect(resume||"/connexion/","__Host-phn="+end+"."+await signed(end,env));
   }
   message="Code incorrect. Réessayez.";
 }else if(url.pathname==="/ouvrir"&&request.method==="POST")message="La demande ne peut pas être vérifiée. Rechargez la page et réessayez.";
 const pass=cookies.match(/(?:^|; )__Host-phn=(\d+)\.([a-f0-9]{64})(?:;|$)/);
 if(!pass||Number(pass[1])<=Date.now()||pass[2]!==await signed(pass[1],env))
   return new Response(gateForm(resume,message),{status:401,headers:{...headers,"Referrer-Policy":"strict-origin","Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; form-action 'self'; frame-ancestors 'none'"}});
 if(url.pathname.startsWith("/api/")){
   if(env.MAIL_PROVIDER==="cloudflare"&&env.CF_TEST_EMAIL)
     env={...env,TEST_EMAILS:[env.TEST_EMAILS,env.CF_TEST_EMAIL].filter(Boolean).join(",")};
   let simulated,failed=false;
   const res=await api(request,env,async(email,link,kind="verification")=>{
     if(kind==="verification"&&env.TEST_EMAILS?.split(",").includes(email)&&email.endsWith("@example.test")&&url.pathname==="/api/auth/sign-up/email"&&new URL(link).origin===env.ORIGIN){simulated=link;return}
     try{await confirmMail(env,email,link,fetch,kind)}catch(e){
       const code=e?.code||e?.message;
       failed=/^(MAIL_(LINK|CONFIG|RESPONSE)|E_[A-Z_]{2,45})$/.test(code)?code:"MAIL_UNKNOWN";
     }
   });
   if(failed)return Response.json({error:"mail",code:failed},{status:502,headers});
   if(simulated&&res.ok)return Response.json({simulated},{headers});
   return res;
 }
 const response=await env.ASSETS.fetch(request);
 const h=new Headers(response.headers);
 for(const [k,v] of Object.entries(headers))h.set(k,v);
 if(url.searchParams.has("token"))h.set("Referrer-Policy","no-referrer");
 return new Response(response.body,{status:response.status,headers:h});
}};
