// Node 24, depuis preview/. Aucun import distant. Voir sauvegarde.md.
import {DatabaseSync} from "node:sqlite";
import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {readFileSync as read, writeFileSync as write, mkdtempSync, rmSync,statSync} from "node:fs";
import {join,resolve} from "node:path";
import {tmpdir} from "node:os";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
process.umask(0o077);
const [mode,keyfile,archive]=process.argv.slice(2);
const name="phn-preprod-eu", id="94a5f9cd-665e-4d96-882b-f424bacb8179";
const header=Buffer.from("PHN-D1-v1/"+id);
function seal(sql,key){
 const nonce=randomBytes(12);
 const c=createCipheriv("aes-256-gcm",key,nonce);
 c.setAAD(header);
 const data=Buffer.concat([c.update(sql),c.final()]);
 return Buffer.concat([header,nonce,c.getAuthTag(),data]);
}
function open(data,key){
 const n=header.length;
 assert.ok(data.subarray(0,n).equals(header));
 const c=createDecipheriv("aes-256-gcm",key,data.subarray(n,n+12));
 c.setAAD(header);c.setAuthTag(data.subarray(n+12,n+28));
 return Buffer.concat([c.update(data.subarray(n+28)),c.final()]);
}
function verify(db){
 const rows=q=>db.prepare(q).all();
 assert.equal(rows("PRAGMA integrity_check")[0].integrity_check,"ok");
 assert.equal(rows("PRAGMA foreign_key_check").length,0);
 for(const [kind,obj] of [["view","allowed_lesson"],["trigger","apply_event"],["index","purchase_access_idx"]])
  assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE type=? AND name=?").get(kind,obj));
 const counts={};
 for(const t of "user account session verification rateLimit learner course lesson purchase payment_event progress allowed_lesson".split(" "))
  counts[t]=rows('SELECT count(*) n FROM "' +t+ '"')[0].n;
 counts.refunded=rows("SELECT count(*) n FROM purchase WHERE revoked_at IS NOT NULL")[0].n;
 counts.completed=rows("SELECT count(*) n FROM progress WHERE completed=1")[0].n;
 assert.ok(counts.course && counts.lesson);
 return counts;
}
function restore(sql){
 const db=new DatabaseSync(":memory:");
 try{
  db.exec("PRAGMA foreign_keys=OFF;");
  db.exec(sql.toString("utf8"));
  db.exec("PRAGMA foreign_keys=ON;");
  const counts=verify(db);
  if(mode==="test"){
   assert.equal(counts.allowed_lesson,1);
   assert.equal(db.prepare("SELECT learner_id FROM allowed_lesson").get().learner_id,"A");
   assert.equal(counts.completed,2);
   assert.equal(counts.refunded,1);
   db.exec("INSERT INTO payment_event(event_id,checkout_id,kind) VALUES('late','b','paid')");
   assert.equal(verify(db).allowed_lesson,1);
   db.exec("INSERT INTO payment_event(event_id,checkout_id,kind) VALUES('refund','a','revoked')");
   assert.equal(verify(db).allowed_lesson,0);
   assert.equal(verify(db).completed,2);
  }
  return counts;
 }finally{db.close()}
}
function run(dir){
 if(mode==="key"){
  write(keyfile,randomBytes(32),{flag:"wx",mode:0o600});return;
 }
 const test=mode==="test";
 assert.ok(test || (["backup","check"].includes(mode) && keyfile && archive));
 if(!test)assert.equal(statSync(keyfile).mode & 0o077,0);
 const key=test?randomBytes(32):read(keyfile);
 assert.equal(key.length,32);
 const target=test?join(dir,"test.enc"):archive;
 if(mode==="check")return console.log(restore(open(read(target),key)));
 const file=join(dir,"dump.sql");
 let original;
 if(test){
  const source=join(dir,"fixture.db");
  const db=new DatabaseSync(source);
  for(const f of ["0001_course","0002_preview","0003_auth"])db.exec(read("../migrations/"+f+".sql","utf8"));
  db.exec(`INSERT INTO user VALUES ('A','A','a@example.test',1,NULL,1,1),('B','B','b@example.test',1,NULL,1,1);
    INSERT INTO account(id,accountId,providerId,userId,createdAt,updatedAt) VALUES('a','A','credential','A',1,1),('b','B','credential','B',1,1);
    INSERT INTO session(id,expiresAt,token,createdAt,updatedAt,userId) VALUES('s',1,'fake',1,1,'A');
    INSERT INTO verification VALUES('v','fake','dummy',1,1,1);
    INSERT INTO rateLimit VALUES('r','fake',1,1);
    INSERT INTO learner VALUES('A'),('B');
    INSERT INTO purchase VALUES('a','A','hauturier',10000,'eur',NULL,NULL,NULL),('b','B','hauturier',10000,'eur',NULL,NULL,NULL);
    INSERT INTO payment_event(event_id,checkout_id,kind) VALUES('1','a','paid'),('2','b','paid'),('3','b','revoked');
    INSERT INTO progress VALUES('A','carte',1),('B','carte',1);`);
  original=verify(db);db.close();
  write(file,execFileSync("sqlite3",[source,".dump"]));
 }else{
  const config=JSON.parse(read("remote.jsonc","utf8"));
  assert.equal(config.name,"phn-v03-preview");
  assert.deepEqual(config.d1_databases.map(d=>[d.database_name,d.database_id]),[[name,id]]);
  execFileSync(resolve("node_modules/.bin/wrangler"),["d1","export",name,"--remote","--config","remote.jsonc","--output",file],
    {env:{...process.env,CLOUDFLARE_ACCOUNT_ID:"fd12c6eb899ce76b8731e0533c09ea88",WRANGLER_SEND_METRICS:"false"},stdio:"inherit"});
 }
 const sql=read(file);
 write(target,seal(sql,key),{flag:"wx",mode:0o600});
 const saved=read(target), recovered=open(saved,key);
 assert.ok(sql.equals(recovered));
 const result=restore(recovered);
 if(test){
  assert.deepEqual(result,original);
  assert.throws(()=>open(saved,randomBytes(32)));
  saved[saved.length-1]^=1;
  assert.throws(()=>open(saved,key));
 }
 console.log(result);
}
const dir=mkdtempSync(join(tmpdir(),"phn-dr-"));
try{run(dir)}catch(e){if(mode==="test")throw e;console.error("Échec du contrôle. Ne pas utiliser cette archive sans validation.");process.exitCode=1}
finally{rmSync(dir,{recursive:true,force:true})}
