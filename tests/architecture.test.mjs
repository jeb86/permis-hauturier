import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {existsSync, readFileSync} from "node:fs";
import worker from "../worker/index.mjs";
import {recordPayment,saveProgress,lookupMedia} from "../worker/course.mjs";
import {isDeepStrictEqual} from "node:util";

// Only reviewed values are allowed. Never print unexpected values in CI.
const expected = {
  "name": "phn-v03-preview",
  "main": "index.mjs",
  "compatibility_date": "2026-12-22",
  "compatibility_flags": [
    "nodejs_compat"
  ],
  "workers_dev": true,
  "preview_urls": false,
  "vars": {
    "STAGE": "preview",
    "ORIGIN": "https://phn-v03-preview.battmann.workers.dev"
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "phn-preprod-eu",
      "database_id": "94a5f9cd-665e-4d96-882b-f424bacb8179",
      "migrations_dir": "../migrations"
    }
  ],
  "assets": {
    "binding": "ASSETS",
    "directory": "../out",
    "run_worker_first": true
  }
};
function readConfig(path) {
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch { assert.fail("Configuration absente ou JSON invalide : " + path); }
}
function allowed(config) {
  return isDeepStrictEqual(config, expected);
}

test("remote preview: exact Worker, origin, D1, assets and public variables only", () => {
  assert.ok(allowed(readConfig("preview/remote.jsonc")), "Configuration distante non approuvée");
  assert.ok(!existsSync("wrangler.preview.jsonc"), "Ancienne cible concurrente présente");
});

test("reject routing, binding, access and inline credential drift", () => {
  for (const change of [
    c => c.name = "other",
    c => c.main = "local.mjs",
    c => c.route = "example.test/*",
    c => c.routes = [{pattern: "example.test", custom_domain: true}],
    c => c.preview_urls = true,
    c => c.assets.run_worker_first = false,
    c => c.d1_databases[0].database_id = "other",
    c => c.d1_databases.push({...c.d1_databases[0]}),
    c => c.vars.ORIGIN = "https://example.test",
    c => c.vars.GATE = "forbidden"
  ]) {
    const copy = structuredClone(expected);
    change(copy);
    assert.equal(allowed(copy), false);
  }
});

test("local test configuration stays offline and separate", () => {
  const local = readConfig("preview/wrangler.jsonc");
  assert.ok(local.name === "phn-disposable" && local.main === "local.mjs");
  assert.ok(local.workers_dev === false && local.preview_urls === false);
  assert.ok(!("route" in local) && !("routes" in local));
  assert.ok(local.d1_databases.length === 1);
  const [db] = local.d1_databases;
  assert.ok(db.remote === false && db.database_name === "phn-auth-disposable");
  assert.ok(db.database_id !== expected.d1_databases[0].database_id);
});

test("historical prototype: reserved paths never served by assets", async () => {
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
