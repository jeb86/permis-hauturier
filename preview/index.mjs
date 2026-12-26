import {api} from "./service.mjs";
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(!env.ORIGIN?.startsWith("https://")||url.origin!==env.ORIGIN||env.STAGE!=="preview")return new Response(null,{status:503});
 if(url.pathname==="/api/stripe/webhook"&&request.method==="POST")return api(request,env);
 if(!env.GATE||env.GATE.length<24||request.headers.get("authorization")!=="Basic "+btoa("preview:"+env.GATE))
   return new Response(null,{status:401,headers:{"WWW-Authenticate":'Basic realm="PHN test"',"Cache-Control":"no-store"}});
 if(url.pathname.startsWith("/api/"))return api(request,env,async(email,link)=>{
   if(!env.MAIL_KEY||!env.MAIL_FROM)throw Error("Mail unavailable");
   const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{authorization:"Bearer "+env.MAIL_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[email],subject:"Essai Permis Hauturier — confirmation",text:"Confirmez votre adresse pour la préproduction : "+link})});
   if(!r.ok)throw Error("Mail failed");
 });
 const response=await env.ASSETS.fetch(request);
 const headers=new Headers(response.headers);
 headers.set("X-Robots-Tag","noindex, nofollow");headers.set("Cache-Control","private, no-store");
 return new Response(response.body,{status:response.status,headers});
}};
