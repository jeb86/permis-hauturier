import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import worker from "../worker/index.mjs";
import {recordPayment,saveProgress,lookupMedia} from "../worker/course.mjs";
const config=JSON.parse(readFileSync("wrangler.preview.jsonc","utf8"));
test("preview isolated, reserved paths never served by assets",async()=>{
  assert.equal(config.workers_dev,false);
  assert.equal(config.preview_urls,false);
  assert.equal(config.routes,undefined);
  assert.equal(config.assets.binding,"ASSETS");
  for(const path of ["api","private","lab"]) assert.ok(config.assets.run_worker_first.includes("/"+path+"/*"));
  const env={ASSETS:{fetch:()=>new Response("public")}};
  const hit=path=>worker.fetch(new Request("https://example.test"+path),env);
  assert.equal(await (await hit("/cours/")).text(),"public");
  assert.equal((await hit("/api/health")).status,200);
  for(const path of ["/api/me","/api/auth/sign-in/email","/api/progress","/api/media","/api/checkout","/api/stripe/webhook","/private/test.mp4","/lab/bootstrap","/api/unknown"]){
    const res=await hit(path);
    assert.ok([503,404].includes(res.status)); assert.match(res.headers.get("cache-control"),/no-store/);
  }
});
function setup(t){
 const db=new DatabaseSync(":memory:"); t.after(()=>db.close());
 db.exec(readFileSync("migrations/0001_course.sql","utf8"));
 db.exec("INSERT INTO learner VALUES ('a'),('b'); INSERT INTO course VALUES ('one'),('two'); INSERT INTO lesson VALUES ('map','one','key1'),('tide','two','key2'); INSERT INTO purchase(checkout_id,learner_id,course_id,expected_amount,currency) VALUES ('s','a','one',10000,'eur');");
 return db;
}
test("wrong amount, currency, replay, cross-account and cross-course isolation",t=>{
 const db=setup(t), event=db.prepare(recordPayment), save=db.prepare(saveProgress), media=db.prepare(lookupMedia);
 assert.equal(save.run(1,"a","map").changes,0);
 assert.equal(event.run("e","paid","s",1,"eur").changes,0);
 assert.equal(event.run("e","paid","s",10000,"usd").changes,0);
 assert.equal(event.run("e","paid","s",10000,"eur").changes,1);
 assert.equal(event.run("e","paid","s",10000,"eur").changes,0);
 assert.equal(media.get("a","map").private_object_key,"key1");
 assert.equal(media.get("b","map"),undefined);
 assert.equal(media.get("a","tide"),undefined);
 assert.equal(save.run(1,"b","map").changes,0);
 assert.equal(save.run(1,"a","map").changes,1);
 db.exec("UPDATE purchase SET expires_at=unixepoch()-1");
 assert.equal(media.get("a","map"),undefined);
 assert.equal(save.run(0,"a","map").changes,0);
});
test("late payment cannot restore a revoked purchase",t=>{
 const db=setup(t), event=db.prepare(recordPayment);
 for(const kind of ["revoked","paid"]) event.run(kind,kind,"s",10000,"eur");
 assert.equal(db.prepare(lookupMedia).get("a","map"),undefined);
});
