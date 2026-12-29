import {browserScenario} from "./browser.mjs";
import assert from "node:assert/strict";
import Stripe from "stripe";
import {randomBytes} from "node:crypto";
import {mkdtemp,writeFile,rm,readFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawn} from "node:child_process";
import {setTimeout as delay} from "node:timers/promises";
const origin="http://127.0.0.1:8787";
const state=await mkdtemp(join(tmpdir(),"phn-auth-"));
const labKey=randomBytes(32).toString("hex");
const secret=randomBytes(32).toString("hex");
const hookSecret="whsec_"+randomBytes(32).toString("hex");
const stripe=new Stripe("sk_test_lab_dummy");
let devVarsCreated=false;
const wrangler=join(process.cwd(),"node_modules",".bin","wrangler");
let child;
let log="";
let count=0;
async function command(args){
  await new Promise((resolve,reject)=>{
    const p=spawn(wrangler,args,{stdio:"inherit",env:{...process.env,WRANGLER_SEND_METRICS:"false"}});
    p.on("error",reject);p.on("exit",code=>code===0?resolve():reject(new Error("Wrangler "+code)));
  });
}
function client(ip){
  const jar=new Map();
  return {jar, async fetch(path,{method="GET",body,headers={},redirect="manual",cookies=true,rawBody}={}){
    const res=await fetch(new URL(path,origin),{
      method,redirect,
      headers:{origin,...(ip?{"cf-connecting-ip":ip}:{}),...(cookies&&jar.size?{cookie:[...jar].map(([k,v])=>k+"="+v).join("; ")}:{}),
        ...(body!==undefined?{"content-type":"application/json"}:{}),...headers},
      ...(rawBody!==undefined?{body:rawBody}:body!==undefined?{body:JSON.stringify(body)}:{})
    });
    if(cookies)for(const set of res.headers.getSetCookie()){
      const [pair,...attrs]=set.split(";");const i=pair.indexOf("=");const name=pair.slice(0,i);const value=pair.slice(i+1);
      if(attrs.some(a=>a.trim().toLowerCase()==="max-age=0") || value==="")jar.delete(name);else jar.set(name,value);
    }
    return res;
  }};
}
const lab=client();
async function control(path,body={}){
  const r=await lab.fetch("/lab/"+path,{method:"POST",body,headers:{"x-lab-key":labKey}});
  assert.equal(r.status,200,"lab "+path+" failed");return r.json();
}
async function status(r,wanted,where){
  if(r.status!==wanted) {
    // Don't log emails, tokens, cookies, or response bodies.
    throw new Error(where+": expected HTTP "+wanted+", got "+r.status);
  }
}
async function check(name,callback){await callback();count++;console.log("PASS "+name);}
const post=(c,path,body={},headers={})=>c.fetch("/api/auth/"+path,{method:"POST",body,headers});
const A="alice@example.test",B="bob@example.test",C="charlie@example.test",pw="LabPassword-01!x",pw2="LabPassword-02!y";
async function register(c,email){
  await status(await post(c,"sign-up/email",{email,password:pw,name:"Fictional student",callbackURL:origin+"/"}),200,"signup");
  const mail=await control("mail",{email,kind:"verification"});
  assert.equal(new URL(mail.url).origin,origin);
  return mail.url;
}
async function signin(c,email,password=pw){return post(c,"sign-in/email",{email,password});}
try{
  await command(["d1","execute","phn-auth-disposable","--local","--persist-to",state,"--file","../migrations/0001_course.sql"]);
  await command(["d1","execute","phn-auth-disposable","--local","--persist-to",state,"--file","../migrations/0002_preview.sql"]);
  // Pass random lab credentials only as transient development values. No real service/account secrets.
  // .dev.vars is ignored and is removed after the test.
  await writeFile(".dev.vars","LAB_KEY="+labKey+"\nBETTER_AUTH_SECRET="+secret+"\nSTRIPE_WEBHOOK_SECRET="+hookSecret+"\n",{flag:"wx",mode:0o600});
  devVarsCreated=true;
  child=spawn(wrangler,["dev","--local","--ip","127.0.0.1","--port","8787","--persist-to",state],{
    stdio:["ignore","pipe","pipe"],env:{...process.env,WRANGLER_SEND_METRICS:"false"}
  });
  child.stdout.on("data",d=>log+=d);child.stderr.on("data",d=>log+=d);
  let ready=false;
  for(let i=0;i<80;i++){
    if(child.exitCode!==null)break;
    try{if((await lab.fetch("/health")).ok){ready=true;break;}}catch{}
    await delay(500);
  }
  assert.ok(ready,"Local Worker failed to start");
  await check("Better Auth migration on a real local workerd D1 binding",async()=>{const schema=await control("bootstrap");for(const ddl of schema.ddl)console.log("AUTH_SCHEMA "+JSON.stringify(ddl));});
  const a=client(),b=client(),anon=client();
  let verifyA;
  await check("Signup generates a verification email in a fictitious inbox",async()=>{verifyA=await register(a,A);});
  await check("Unverified account cannot sign in or read private routes",async()=>{
    assert.ok(!(await signin(a,A)).ok);
    await status(await a.fetch("/api/me"),401,"unverified session");
  });
  await check("Verification link and correct password create a session",async()=>{
    const v=await a.fetch(verifyA);assert.ok(v.status===200||(v.status>=300&&v.status<400),"verification failed");
    const r=await signin(a,A);await status(r,200,"sign in");
    assert.ok(r.headers.getSetCookie().some(c=>/httponly/i.test(c)&&/samesite=/i.test(c)),"missing secure cookie attributes");
    const m=await a.fetch("/api/me");await status(m,200,"session");assert.equal((await m.json()).email,A);
  });
  await check("Unpaid and anonymous access blocked, even on return from Checkout",async()=>{
    await status(await a.fetch("/api/lesson?retour=1"),403,"unpaid");
    await status(await anon.fetch("/api/lesson"),401,"anonymous");
    await status(await a.fetch("/api/checkout",{method:"POST",headers:{origin:"https://example.test"}}),403,"origin");
  });
  const checkout=await a.fetch("/api/checkout",{method:"POST"});
  await status(checkout,200,"checkout fixture");
  const order=await control("order");
  const event={id:"evt_fixture",type:"checkout.session.completed",livemode:false,data:{object:{id:order.checkout_id,mode:"payment",payment_status:"paid",metadata:{course:"hauturier"},client_reference_id:order.learner_id,amount_total:10000,currency:"eur",livemode:false}}};
  async function notify(e,secret=hookSecret){
    const payload=JSON.stringify(e);
    const signature=stripe.webhooks.generateTestHeaderString({payload,secret});
    return anon.fetch("/api/stripe/webhook",{method:"POST",rawBody:payload,headers:{"stripe-signature":signature}});
  }
  await check("Stripe SDK signed fixtures: reject wrong secret, live mode, amount and unpaid",async()=>{
    await status(await notify(event,"wrong"),400,"signature");
    await status(await notify({...event,livemode:true}),403,"live");
    await status(await notify({...event,data:{object:{...event.data.object,amount_total:1}}}),409,"amount");
    await status(await notify({...event,data:{object:{...event.data.object,payment_status:"unpaid"}}}),200,"unpaid");
    await status(await a.fetch("/api/lesson"),403,"still blocked");
  });
  await check("Signed simulated payment, duplicate and private lesson",async()=>{
    const confirmation=await notify(event);console.log("Account checks",await control("counts"));await status(confirmation,200,"payment");await status(await notify(event),200,"duplicate");
    const lesson=await a.fetch("/api/lesson");await status(lesson,200,"course");
    assert.match((await lesson.json()).text,/six milles/);
  });
  await check("Progress persists after logout and re-login; second user isolated",async()=>{
    await status(await a.fetch("/api/progress",{method:"POST",body:{completed:true}}),200,"progress");
    await status(await post(a,"sign-out"),200,"logout");
    await status(await a.fetch("/api/lesson"),401,"session closed");
    await status(await signin(a,A),200,"re-login");
    assert.equal((await (await a.fetch("/api/lesson")).json()).completed,true);
    await b.fetch(await register(b,B));await status(await signin(b,B),200,"login B");
    await status(await b.fetch("/api/lesson"),403,"second student");
  });
  await check("Password reset: proof of email, token usage, sessions and entitlement",async()=>{
    const D="diane@example.test",d=client("192.0.2.10"),d2=client("192.0.2.11");
    const verification=await register(d,D);
    const request=async()=>{
      await status(await post(d,"request-password-reset",{email:D,redirectTo:origin+"/connexion/?reset=1"}),200,"request reset");
      const mail=await control("mail",{email:D});
      const url=new URL(mail.url);
      assert.equal(url.origin,origin);assert.equal(url.pathname,"/connexion/");assert.equal(url.searchParams.get("reset"),"1");
      assert.ok(url.searchParams.get("token"));return url.searchParams.get("token");
    };
    await status(await post(d,"request-password-reset",{email:D,redirectTo:"https://example.test/"}),403,"external redirect");
    const token=await request();
    assert.ok(!(await post(d,"reset-password",{token:"invalid",newPassword:pw2})).ok);
    await status(await post(d,"reset-password",{token,newPassword:"too-short"}),400,"short password");
    await status(await post(d,"reset-password",{token,newPassword:pw2}),200,"reset");
    assert.ok(!(await signin(d,D,pw2)).ok,"reset must not verify email");
    assert.ok(!(await post(d,"reset-password",{token,newPassword:pw})).ok,"used token");
    const v=await d.fetch(verification);assert.ok(v.status===200||(v.status>=300&&v.status<400),"verification failed");
    await status(await signin(d,D,pw2),200,"new password after verification");
    await status(await signin(d2,D,pw2),200,"second session");
    const token2=await request();
    await status(await post(client("192.0.2.12"),"reset-password",{token:token2,newPassword:pw}),200,"second reset");
    await status(await d.fetch("/api/me"),401,"first session revoked");await status(await d2.fetch("/api/me"),401,"second session revoked");
    await status(await signin(d,D,pw),200,"login after reset");
    await status(await d.fetch("/api/lesson"),403,"payment still required");
  });
  await check("Mobile Chromium: signup, verification, mock Checkout, unlock, persistence, logout",()=>browserScenario(origin,control,notify,event));
  await check("Full refund closes only purchased access and preserves progress",async()=>{
    const refund=(status,amount)=>({id:"evt_refund_"+status+amount,type:"refund.created",livemode:false,data:{object:{object:"refund",payment_intent:"pi_fixture",status,amount,currency:"eur"}}});
    const full=refund("succeeded",10000);
    await status(await notify(full,"invalid"),400,"bad refund signature");
    await status(await notify({...full,livemode:true}),403,"live refund");
    for(const r of [refund("pending",10000),refund("failed",10000),refund("succeeded",5000)]){
      await status(await notify(r),200,"ignored refund");
      await status(await a.fetch("/api/lesson"),200,"still paid");
    }
    const before=await control("counts");
    for(const e of [full,full,event])await status(await notify(e),200,"refund and replay");
    assert.equal((await control("counts")).events,before.events+1);
    assert.equal((await control("counts")).access,before.access-1);
    await status(await a.fetch("/api/lesson"),403,"revoked");
    await status(await a.fetch("/api/progress",{method:"POST",body:{completed:false}}),403,"progress protected");
    const afterRefund=await (await a.fetch("/api/me?retour=1")).json();
    assert.equal(afterRefund.access,false);assert.equal(afterRefund.payment,"refunded");
    assert.equal((await control("counts")).completed,before.completed);assert.ok(before.completed>=1);
    await status(await b.fetch("/api/lesson"),403,"other unpaid learner");
  });
  console.log(count+" checks passed. No external Stripe or email calls.");
}finally{
 child?.kill("SIGTERM");
 if(devVarsCreated)await rm(".dev.vars",{force:true});
 await rm(state,{recursive:true,force:true});
}
