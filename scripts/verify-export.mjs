import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const publicMode = process.env.PHN_PUBLIC_SITE === "1";
const publicPages = ["index.html","permis-hauturier-candidat-libre/index.html","cours/index.html","exercices/index.html"];
const draftPages = ["connexion","espace-candidat","tarifs","examens-blancs"];
for (const path of publicPages) {
  const html = readFileSync("out/" + path,"utf8");
  assert.match(html, /<html lang="fr"/);
  assert.match(html, /rel="canonical" href="https:\/\/permis-hauturier\.net\//);
  assert.match(html, publicMode ? /name="robots" content="index, follow"/ : /name="robots" content="noindex, nofollow"/);
}
for (const route of draftPages) {
  const html = readFileSync("out/" + route + "/index.html","utf8");
  assert.match(html,/name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(html,/<input|<form/);
}
const sitemap = readFileSync("out/sitemap.xml","utf8");
assert.equal((sitemap.match(/<loc>/g) ?? []).length,publicMode ? 4 : 0);
for (const draft of draftPages) assert.doesNotMatch(sitemap,new RegExp("/"+draft+"/"));
console.log("Export vérifié : métadonnées, indexation et pages non ouvertes.");
