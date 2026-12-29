import {api,authFor} from "./service.mjs";
import {getMigrations} from "better-auth/db/migration";
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.origin!=="http://127.0.0.1:8787"||env.LAB_MODE!=="local-only"||!env.LAB_KEY)return new Response(null,{status:404});
 const send=async(email,link)=>{await env.DB.prepare("INSERT INTO lab_mail VALUES(?,?)").bind(email,link).run()};
 if(url.pathname==="/health")return Response.json({});
 if(url.pathname.startsWith("/lab/")){
   if(request.headers.get("x-lab-key")!==env.LAB_KEY)return new Response(null,{status:403});
   if(url.pathname==="/lab/bootstrap"){
     await (await getMigrations(authFor(env,send).options)).runMigrations();
     const schema=await env.DB.prepare("SELECT sql FROM sqlite_master WHERE tbl_name IN ('user','session','account','verification','rateLimit') AND sql IS NOT NULL ORDER BY rowid").all();
     await env.DB.exec("CREATE TABLE lab_mail(email TEXT,url TEXT)");
     return Response.json({ddl:schema.results.map(row=>row.sql)});
   }
   if(url.pathname==="/lab/mail")return Response.json(await env.DB.prepare("SELECT url FROM lab_mail WHERE email=? ORDER BY rowid DESC LIMIT 1").bind((await request.json()).email).first());
   if(url.pathname==="/lab/counts")return Response.json(await env.DB.prepare("SELECT (SELECT count(*) FROM lesson) AS lessons,(SELECT count(*) FROM progress WHERE completed=1) AS completed,(SELECT count(*) FROM payment_event) AS events,(SELECT count(*) FROM purchase WHERE paid_at IS NOT NULL) AS paid,(SELECT count(*) FROM allowed_lesson) AS access").first());
   if(url.pathname==="/lab/order")return Response.json(await env.DB.prepare("SELECT * FROM purchase WHERE checkout_id=?").bind((await request.json()).id||"cs_test_fixture").first());
   return new Response(null,{status:404});
 }
 if(!url.pathname.startsWith("/api/"))return env.ASSETS.fetch(request);
 return api(request,env,send,async params=>{
  if(params.line_items[0].price_data.unit_amount!==10000||params.metadata.course!=="hauturier"||!params.client_reference_id)throw Error("checkout");
  const id=(await env.DB.prepare("SELECT COUNT(*) AS n FROM purchase").first()).n?"cs_test_browser":"cs_test_fixture";return {id,livemode:false,url:"https://checkout.stripe.com/c/pay/cs_test_fixture"};
 },async pi=>{
   const order=await env.DB.prepare("SELECT learner_id FROM purchase WHERE checkout_id='cs_test_fixture'").first();
   return {has_more:false,data:[{id:"cs_test_fixture",payment_intent:pi,livemode:false,mode:"payment",amount_total:10000,currency:"eur",metadata:{course:"hauturier"},client_reference_id:order.learner_id}]};
 });
}};
