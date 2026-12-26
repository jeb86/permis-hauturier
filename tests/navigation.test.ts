import { test } from "node:test";
import assert from "node:assert/strict";
import { navigationMinutes, normalizeHeading } from "../lib/navigation";
test("distance et durée : 12 M à 6 nd", () => assert.equal(navigationMinutes(12,6),120));
test("convertit les heures décimales", () => assert.equal(navigationMinutes(15,6),150));
test("refuse les vitesses non positives et les entrées invalides", () => {
  for (const [d,s] of [[1,0],[1,-1],[-1,1],[NaN,1],[1,Infinity]]) assert.throws(() => navigationMinutes(d,s),RangeError);
});
test("normalise les angles", () => {
  assert.equal(normalizeHeading(370),10); assert.equal(normalizeHeading(-10),350); assert.equal(normalizeHeading(360),0); assert.throws(() => normalizeHeading(NaN),RangeError);
});
