import assert from "node:assert/strict";
import {confirmMail} from "./mail.mjs";
const email="test@example.com",env={MAIL_KEY:"fake",MAIL_FROM:"onboarding@resend.dev",TEST_EMAILS:email,ORIGIN:"https://preview.example.com"};
const link=env.ORIGIN+"/api/auth/verify-email?token=fake&callbackURL="+encodeURIComponent(env.ORIGIN+"/connexion/");
let count=0;
const mock=async(url,o)=>{count++;assert.equal(url,"https://api.resend.com/emails");assert.deepEqual(JSON.parse(o.body).to,[email]);assert.ok(JSON.parse(o.body).text.includes(link));return Response.json({id:"mock"})};
await confirmMail(env,email,link,mock);
for(const [to,url] of [["other@example.com",link],[email,link+"bad"],[email,link.replace("preview","other")]])await assert.rejects(confirmMail(env,to,url,mock));
assert.equal(count,1);
await assert.rejects(confirmMail(env,email,link,async()=>new Response(null,{status:403})));
console.log("Mail checks passed")

{
 const origin="https://phn-v03-preview.battmann.workers.dev";
 const target=origin+"/api/auth/verify-email?token=fake&callbackURL="+encodeURIComponent(origin+"/connexion/");
 let sent=0;
 const cf={...env,ORIGIN:origin,STAGE:"preview",MAIL_PROVIDER:"cloudflare",CF_TEST_EMAIL:email,
   EMAIL:{send:async m=>{sent++;assert.equal(m.from,"contact@permis-hauturier.net");assert.equal(m.to,email);assert.ok(m.text.includes(target));return {messageId:"fake"}}}};
 await confirmMail(cf,email,target,mock);
 for(const change of [{STAGE:"other"},{CF_TEST_EMAIL:"other@example.com"},{EMAIL:null},{EMAIL:{send:async()=>({})}},{EMAIL:{send:async()=>{throw Error("refused")}}}]){
   await assert.rejects(confirmMail({...cf,...change},email,target,mock));
 }
 await assert.rejects(confirmMail(cf,email,link,mock));
 assert.equal(sent,1);
 assert.equal(count,1);
 console.log("Cloudflare checks passed");
}

{
 const origin="https://phn-v03-preview.battmann.workers.dev";
 const target=origin+"/connexion/?reset=1&token=fake";
 let sent=0;
 const cf={...env,ORIGIN:origin,STAGE:"preview",MAIL_PROVIDER:"cloudflare",CF_TEST_EMAIL:email,
   EMAIL:{send:async m=>{sent++;assert.equal(m.from,"contact@permis-hauturier.net");assert.equal(m.to,email);assert.match(m.subject,/Réinitialisez/);assert.ok(m.text.includes(target));return {messageId:"fake"}}}};
 await confirmMail(cf,email,target,mock,"reset");
 for(const bad of [target+"&token=other",target.replace("battmann","other"),target.replace("reset=1","reset=0")])await assert.rejects(confirmMail(cf,email,bad,mock,"reset"));
 await assert.rejects(confirmMail(cf,email,target,mock));assert.equal(sent,1);
 console.log("Password reset mail checks passed");
}

{
 const origin="https://phn-v03-preview.battmann.workers.dev";
 const a="one@example.com",b="two@example.com",c="three@example.com";
 const delivered=[];
 const cf={ORIGIN:origin,STAGE:"preview",MAIL_PROVIDER:"cloudflare",CF_TEST_EMAIL:[a,b].join(","),TEST_EMAILS:[a,b,c].join(","),
   EMAIL:{send:async m=>{delivered.push(m.to);return {messageId:"fake"}}}};
 for(const [kind,path] of [["verification","/api/auth/verify-email?token=fake&callbackURL="+encodeURIComponent(origin+"/connexion/")],["reset","/connexion/?reset=1&token=fake"]]){
   for(const to of [a,b])await confirmMail(cf,to,origin+path,mock,kind);
   await assert.rejects(confirmMail(cf,c,origin+path,mock,kind),/MAIL_CONFIG/);
   await assert.rejects(confirmMail({...cf,CF_TEST_EMAIL:cf.TEST_EMAILS},a,origin+path,mock,kind),/MAIL_CONFIG/);
 }
 assert.deepEqual(delivered,[a,b,a,b]);
 assert.equal(count,1);
 console.log("Two preview recipients isolated");
}
