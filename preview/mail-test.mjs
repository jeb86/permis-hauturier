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
