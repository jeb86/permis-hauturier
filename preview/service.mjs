import {betterAuth} from "better-auth";
import Stripe from "stripe";
import {lookupMedia,saveProgress} from "../worker/course.mjs";
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex"}});
const denied=()=>json({error:"Accès refusé"},403);
const amount=10000;
export function authFor(env,send){
 return betterAuth({
   database:env.DB,baseURL:env.ORIGIN,secret:env.BETTER_AUTH_SECRET,trustedOrigins:[env.ORIGIN],
   emailAndPassword:{enabled:true,requireEmailVerification:true,minPasswordLength:12,
     resetPasswordTokenExpiresIn:3600,revokeSessionsOnPasswordReset:true,
     sendResetPassword:async({user,token})=>{
       const link=env.ORIGIN+"/connexion/?"+new URLSearchParams({reset:"1",token});
       await send(user.email,link,"reset");
     }},
   emailVerification:{expiresIn:3600,sendOnSignUp:true,sendVerificationEmail:async({user,url})=>send(user.email,url)},
   session:{expiresIn:86400,cookieCache:{enabled:false}},
   advanced:{ipAddress:{ipAddressHeaders:["cf-connecting-ip"]}},
   rateLimit:{enabled:true,storage:"database",window:60,max:100,customRules:{"/send-verification-email":{window:60,max:2},"/sign-in/email":{window:60,max:10},"/request-password-reset":{window:60,max:2},"/reset-password":{window:60,max:5}}}
 });
}
export async function api(request,env,send,createTestCheckout,labSessions){
 const url=new URL(request.url),path=url.pathname,post=request.method==="POST";
 if(url.origin!==env.ORIGIN || !env.DB || !env.BETTER_AUTH_SECRET || !env.STRIPE_SECRET_KEY?.startsWith("sk_test_") || !env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_"))return json({},503);
 const stripe=new Stripe(env.STRIPE_SECRET_KEY);
 if(path==="/api/stripe/webhook"&&post){
   let event;
   try{event=await stripe.webhooks.constructEventAsync(await request.text(),request.headers.get("stripe-signature")||"",env.STRIPE_WEBHOOK_SECRET,300,Stripe.createSubtleCryptoProvider())}catch{return json({},400)}
   if(event.livemode!==false)return denied();
   if(["refund.created","refund.updated"].includes(event.type)){
     const r=event.data.object;
     if(r.object!=="refund"||r.status!=="succeeded"||!r.payment_intent?.startsWith("pi_"))return json({ignored:true});
     let matches;
     try{
       matches=labSessions?await labSessions(r.payment_intent):
         await stripe.checkout.sessions.list({payment_intent:r.payment_intent,limit:2});
     }catch{return json({},503)}
     if(matches.has_more||matches.data.length!==1)return json({},409);
     const s=matches.data[0];
     if(s.livemode!==false||s.mode!=="payment"||s.payment_intent!==r.payment_intent||!s.id?.startsWith("cs_test_"))return denied();
     const order=await env.DB.prepare("SELECT learner_id,course_id,expected_amount,currency FROM purchase WHERE checkout_id=?").bind(s.id).first();
     if(!order||order.learner_id!==s.client_reference_id||order.course_id!==s.metadata?.course||
        order.expected_amount!==s.amount_total||order.currency!==s.currency||r.currency!==s.currency)return json({},409);
     if(r.amount!==order.expected_amount)return json({ignored:true});
     // The existing apply_event trigger revokes only this purchase, even before a delayed paid event.
     await env.DB.prepare("INSERT INTO payment_event(event_id,checkout_id,kind) VALUES(?,?,'revoked') ON CONFLICT(event_id) DO NOTHING").bind(event.id,s.id).run();
     const result=await env.DB.prepare("SELECT 1 FROM purchase p JOIN payment_event e ON e.checkout_id=p.checkout_id WHERE p.checkout_id=? AND e.event_id=? AND e.kind='revoked' AND p.revoked_at IS NOT NULL").bind(s.id,event.id).first();
     return result?json({received:true}):json({},409);
   }
   if(!["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type))return json({ignored:true});
   const s=event.data.object;
   if(s.livemode!==false||s.mode!=="payment"||s.payment_status!=="paid"||!s.id?.startsWith("cs_test_"))return json({ignored:true});
   const order=await env.DB.prepare("SELECT learner_id,course_id,expected_amount,currency FROM purchase WHERE checkout_id=?").bind(s.id).first();
   if(!order||order.learner_id!==s.client_reference_id||order.course_id!==s.metadata?.course||order.expected_amount!==s.amount_total||order.currency!==s.currency)return json({},409);
   await env.DB.batch([
     env.DB.prepare("INSERT INTO payment_event(event_id,checkout_id,kind) VALUES(?,?,?) ON CONFLICT(event_id) DO NOTHING").bind(event.id,s.id,"paid"),
     env.DB.prepare("UPDATE purchase SET paid_at=coalesce(paid_at,unixepoch()) WHERE checkout_id=? AND EXISTS(SELECT 1 FROM payment_event WHERE event_id=? AND checkout_id=? AND kind=?)").bind(s.id,event.id,s.id,"paid")
   ]);
   const accepted=await env.DB.prepare("SELECT 1 AS ok FROM payment_event e JOIN purchase p ON p.checkout_id=e.checkout_id WHERE e.event_id=? AND e.checkout_id=? AND e.kind=? AND p.paid_at IS NOT NULL").bind(event.id,s.id,"paid").first();
   if(!accepted)return json({},409);
   return json({received:true});
 }
 if(post&&request.headers.get("origin")!==env.ORIGIN)return denied();
 const auth=authFor(env,send);
 if(path.startsWith("/api/auth/")){
   if(!["/api/auth/send-verification-email","/api/auth/sign-up/email","/api/auth/sign-in/email","/api/auth/verify-email","/api/auth/request-password-reset","/api/auth/reset-password","/api/auth/sign-out"].includes(path))return denied();
   if(path.endsWith("/send-verification-email")||path.endsWith("/sign-up/email")||path.endsWith("/sign-in/email")||path.endsWith("/request-password-reset")){
     if(!post||!request.headers.get("content-type")?.startsWith("application/json"))return denied();
     const data=await request.clone().json().catch(()=>null);
     if(path.endsWith("/send-verification-email")&&data?.callbackURL!==env.ORIGIN+"/connexion/")return denied();
     if(!data?.email||!env.TEST_EMAILS?.split(",").includes(data.email))return denied();
     if(path.endsWith("/request-password-reset")&&data.redirectTo!==env.ORIGIN+"/connexion/?reset=1")return denied();
   }
   if(path==="/api/auth/reset-password"){
     if(!post||!request.headers.get("content-type")?.startsWith("application/json"))return denied();
     const data=await request.clone().json().catch(()=>null);
     if(typeof data?.token!=="string"||!/^[-A-Za-z0-9._]+$/.test(data.token)||data.token.length>4096||
        typeof data.newPassword!=="string"||data.newPassword.length<12)return json({},400);
   }
   return auth.handler(request);
 }
 const session=await auth.api.getSession({headers:request.headers});
 if(!session?.user?.emailVerified||!env.TEST_EMAILS?.split(",").includes(session.user.email))return json({},401);
 const id=session.user.id;
 const access=await env.DB.prepare(lookupMedia).bind(id,"carte").first();
 if(path==="/api/me"&&request.method==="GET"){
   let payment=access?"paid":"none";
   if(!access){
     const order=await env.DB.prepare("SELECT checkout_id,revoked_at,paid_at FROM purchase WHERE learner_id=? AND course_id='hauturier' ORDER BY rowid DESC LIMIT 1").bind(id).first();
     if(order?.revoked_at!=null)payment="refunded";
     else if(order?.paid_at!=null)payment="inactive";
     else if(order && url.searchParams.get("retour")==="1"){
       try{
         const checkout=createTestCheckout?{payment_status:"paid",livemode:false}:await stripe.checkout.sessions.retrieve(order.checkout_id);
         if(checkout.livemode===false && checkout.payment_status==="paid")payment="pending";
       }catch{return json({},503)}
     }
   }
   return json({email:session.user.email,access:!!access,payment});
 }
 if(path==="/api/checkout"&&post){
   if(access)return json({},409);
   const params={mode:"payment",allowed_payment_method_types:["card"],client_reference_id:id,metadata:{course:"hauturier"},
    line_items:[{price_data:{currency:"eur",unit_amount:amount,product_data:{name:"Permis hauturier — essai fictif"}},quantity:1}],
    success_url:env.ORIGIN+"/espace-candidat/?retour=1",cancel_url:env.ORIGIN+"/espace-candidat/?annule=1"};
   const s=await (createTestCheckout?createTestCheckout(params):stripe.checkout.sessions.create(params,{idempotencyKey:"phn-card-v2-"+id+"-"+Math.floor(Date.now()/1800000)}));
   if(s.livemode!==false||!s.id.startsWith("cs_test_")||new URL(s.url).origin!=="https://checkout.stripe.com")return denied();
   await env.DB.batch([env.DB.prepare("INSERT OR IGNORE INTO learner(id) VALUES(?)").bind(id),
     env.DB.prepare("INSERT OR IGNORE INTO purchase(checkout_id,learner_id,course_id,expected_amount,currency) VALUES(?,?,?,?,?)").bind(s.id,id,"hauturier",amount,"eur")]);
   return json({url:s.url});
 }
 if(!access)return denied();
 if(path==="/api/lesson"&&request.method==="GET"){
   const progress=await env.DB.prepare("SELECT completed FROM progress WHERE learner_id=? AND lesson_id='carte'").bind(id).first();
   return json({title:"Mesurer une distance sur la carte",text:"Ouvrez le compas à pointes sèches entre les deux points. Reportez cet écart sur le bord gradué en latitude, au voisinage du tracé. Entre 49°12′ N et 49°18′ N sur le même méridien, vous lisez six minutes, soit environ six milles. À quatre nœuds sur le fond, comptez une heure et demie.",completed:!!progress?.completed});
 }
 if(path==="/api/progress"&&post){
   const data=await request.json().catch(()=>null);
   if(typeof data?.completed!=="boolean")return json({},400);
   const result=await env.DB.prepare(saveProgress).bind(Number(data.completed),id,"carte").run();
   return result.meta.changes?json({saved:true}):denied();
 }
 return json({},404);
}
