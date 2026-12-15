import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("bridge route", () => {
  const x = structuredClone(example);
  assert.deepEqual(
    analyze(x).steps.map((r) => r.to),
    ["bridge", "2", "2"],
  );
});
test("dead end", () => {
  const x = structuredClone(example);
  x.services[0].versions = "1,2";
  assert.equal(analyze(x).summary[0].status, "blocked");
});
test("incompatible initial", () => {
  const x = structuredClone(example);
  x.blocked[0].a = "1";
  assert.throws(() => analyze(x), /initial/);
});

test("Repeated or blank release labels cannot change the destination", () => {
  const x = structuredClone(example);
  x.services[0].versions = "1,bridge,2, bridge ";
  assert.throws(() => analyze(x), /Repeated version for api/);
  x.services[0].versions = "1,2,";
  assert.throws(() => analyze(x), /Blank version/);
});

test("the sole bridge is required", () => {
  const r = analyze(example).bridgeReview[0];
  assert.equal(r.omitted, "bridge");
  assert.equal(r.status, "indispensable");
});
test("alternative intermediate can serve the same purpose", () => {
  const x = structuredClone(example);
  x.services[0].versions = "1,bridge,alternate,2";
  const r = analyze(x).bridgeReview[0];
  assert.equal(r.extraSteps, 0);
  assert.match(r.route, /alternate/);
  assert.doesNotMatch(r.route, /bridge/);
});
test("no invented requirement for direct or blocked upgrades", () => {
  const x = structuredClone(example);
  x.services[0].versions = "1,2";
  assert.deepEqual(analyze(x).bridgeReview, []);
  x.blocked = [];
  assert.deepEqual(analyze(x).bridgeReview, []);
});

test("An alternate step preserves spaces and arrows in the release and service", () => {
  const x = structuredClone(example);
  x.services[0] = { id: "API → edge", versions: "1,bridge,green → trial,2" };
  for (const r of x.blocked) r.left = x.services[0].id;
  const r = analyze(x);
  assert.equal(r.alternateSteps.length, 3);
  assert.deepEqual(r.alternateSteps[0], {
    omittingService: "API → edge",
    omitted: "bridge",
    step: 1,
    service: "API → edge",
    from: "1",
    to: "green → trial",
  });
});
test("Large repeated version labels leave the same shortest route", () => {
  const services = Array.from({ length: 10 }, (_, i) => ({
    id: "s" + i,
    versions: "v".repeat(9000) + ",new",
  }));
  assert.equal(analyze({ services, blocked: [] }).steps.length, 10);
});
