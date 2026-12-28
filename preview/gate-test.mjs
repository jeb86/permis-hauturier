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
assert.equal(r.headers.get("Referrer-Policy"),"no-referrer");
assert.ok((await r.text()).includes('name="resume" value="'+target.replaceAll("&","&amp;")+'"'));
const bad=await open(target,"wrong");
assert.equal(bad.status,401);
assert.ok((await bad.text()).includes('name="resume"'));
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
assert.equal((await get("/connexion/")).status,401);
console.log("Private gate verification resume checks passed");
