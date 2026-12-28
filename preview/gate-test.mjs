import assert from "node:assert/strict";
import worker from "./index.mjs";
const ORIGIN="https://phn-v03-preview.battmann.workers.dev";
const env={ORIGIN,STAGE:"preview",GATE:"fixture-gate-32-character-length",ASSETS:{fetch:async()=>new Response("asset")}};
const token="fixture.token.signature";
const target="/api/auth/verify-email?"+new URLSearchParams({token,callbackURL:ORIGIN+"/connexion/"});
const get=path=>worker.fetch(new Request(ORIGIN+path),env);
const open=(resume,code=env.GATE,origin=ORIGIN)=>worker.fetch(new Request(ORIGIN+"/ouvrir",{method:"POST",
 headers:{origin,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,resume})}),env);
const r=await get(target);
assert.equal(r.status,401);
assert.equal(r.headers.get("Referrer-Policy"),"strict-origin");
assert.ok((await r.text()).includes('name="resume" value="'+target.replaceAll("&","&amp;")+'"'));
const bad=await open(target,"wrong");
assert.equal(bad.status,401);
const badText=await bad.text();assert.ok(badText.includes('name="resume"'));assert.ok(badText.includes("Code incorrect"));
const opened=await open(target);
assert.equal(opened.status,303);
assert.equal(opened.headers.get("Location"),target);
assert.match(opened.headers.get("Set-Cookie"),/^__Host-phn=.*HttpOnly; Secure; SameSite=Lax/);
for(const value of ["","https://example.com"+target,"//example.com"+target,"/espace-candidat/","/api/auth/verify-email?token=x&callbackURL=https://example.com/","/api/auth/verify-email?token=%22%3E&callbackURL="+encodeURIComponent(ORIGIN+"/connexion/"),target+"&token=other",target+"#abc"]){
 const res=await open(value);
 assert.equal(res.status,303);
 assert.equal(res.headers.get("Location"),"/connexion/");
}
const cross=await open(target,env.GATE,"https://example.com");
assert.equal(cross.status,401);
assert.ok((await cross.text()).includes("La demande ne peut pas être vérifiée"));
const opaque=await open(target,env.GATE,"null");assert.equal(opaque.status,401);
assert.equal((await get("/connexion/")).status,401);
console.log("Private gate verification resume checks passed");

const resetTarget="/connexion/?reset=1&token="+token;
const resetGate=await get(resetTarget);
assert.equal(resetGate.status,401);
assert.ok((await resetGate.text()).includes('name="resume" value="'+resetTarget.replaceAll("&","&amp;")+'"'));
const resetOpened=await open(resetTarget);
assert.equal(resetOpened.headers.get("Location"),resetTarget);
const cookie=resetOpened.headers.get("Set-Cookie").split(";")[0];
const resetPage=await worker.fetch(new Request(ORIGIN+resetTarget,{headers:{cookie}}),env);
assert.equal(resetPage.status,200);assert.equal(resetPage.headers.get("Referrer-Policy"),"no-referrer");
for(const invalid of ["https://example.com"+resetTarget,resetTarget+"&token=x",resetTarget+"&reset=1",resetTarget+"#x"]){
 const r=await open(invalid);assert.equal(r.headers.get("Location"),"/connexion/");
}
console.log("Private gate password reset resume checks passed");
