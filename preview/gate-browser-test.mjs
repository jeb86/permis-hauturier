// A real Chromium HTML form over HTTPS. All credentials, keys and assets here are fixtures.
import assert from "node:assert/strict";
import {createServer} from "node:https";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {chromium} from "playwright";
import worker from "./index.mjs";
const dir=await mkdtemp(join(tmpdir(),"phn-gate-"));
let server,browser;
try{
 const key=join(dir,"key.pem"),cert=join(dir,"cert.pem");
 execFileSync("openssl",["req","-x509","-newkey","rsa:2048","-nodes","-days","1","-subj","/CN=localhost","-keyout",key,"-out",cert],{stdio:"ignore"});
 const fixture={STAGE:"preview",GATE:"fixture-gate-32-character-length",ASSETS:{fetch:async()=>new Response("<p>Private fixture</p>",{headers:{"Content-Type":"text/html"}})}};
 const submissions=[];
 server=createServer({key:await readFile(key),cert:await readFile(cert)},async(req,res)=>{
  try{
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   if(req.method==="POST"&&req.url==="/ouvrir")submissions.push({origin:req.headers.origin,referer:req.headers.referer});
   const response=await worker.fetch(new Request(fixture.ORIGIN+req.url,{method:req.method,headers:req.headers,...(req.method==="POST"?{body:Buffer.concat(chunks)}:{})}),fixture);
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch{res.writeHead(500);res.end("Fixture error")}
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));fixture.ORIGIN="https://127.0.0.1:"+server.address().port;
 const origin=fixture.ORIGIN;
 // Ignore only this locally generated certificate; no connections to real services.
 browser=await chromium.launch({channel:"chrome"});
 const context=await browser.newContext({ignoreHTTPSErrors:true});
 const page=await context.newPage();
 assert.equal((await page.goto(origin+"/connexion/")).status(),401);
 const field=()=>page.getByLabel("Code de préproduction");
 const button=()=>page.getByRole("button",{name:"Ouvrir",exact:true});
 await field().fill("wrong");await button().click();
 await page.getByText("Code incorrect. Réessayez.").waitFor({timeout:8000});
 await field().fill(fixture.GATE);await button().click();
 await page.waitForURL(origin+"/connexion/",{timeout:8000});
 await page.getByText("Private fixture").waitFor({timeout:8000});
 assert.equal((await page.reload()).status(),200);
 await context.close();
 const context2=await browser.newContext({ignoreHTTPSErrors:true});
 const page2=await context2.newPage();
 const target=origin+"/connexion/?reset=1&token=fixture-only";
 assert.equal((await page2.goto(target)).status(),401);
 await page2.getByLabel("Code de préproduction").fill(fixture.GATE);
 await page2.getByRole("button",{name:"Ouvrir",exact:true}).click();
 await page2.waitForURL(target,{timeout:8000});
 await page2.getByText("Private fixture").waitFor({timeout:8000});
 assert.equal(submissions.length,3);
 for(const post of submissions){assert.equal(post.origin,origin);assert.equal(post.referer,origin+"/")}
 await context2.close();
 console.log("Chromium native gate form: wrong code, correct code, cookie, reset resume and token-free referrer verified");
}finally{
 await browser?.close();
 if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
 await rm(dir,{recursive:true,force:true});
}
