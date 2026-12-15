function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function versionsFor(service) {
  const list = service.versions.split(",").map((v) => v.trim());
  check(list.every(Boolean), "Blank version for " + service.id);
  check(new Set(list).size === list.length, "Repeated version for " + service.id);
  return list;
}
function sum(a, f) {
  return a.reduce((s, x) => s + f(x), 0);
}
export const example = {
  services: [
    { id: "api", versions: "1,bridge,2" },
    { id: "web", versions: "1,2" },
  ],
  blocked: [
    { left: "api", a: "2", right: "web", b: "1" },
    { left: "api", a: "1", right: "web", b: "2" },
  ],
};
export function analyze({ services, blocked }) {
  let versions = services.map(versionsFor),
    index = new Map(services.map((r, i) => [r.id, i]));
  unique(services, "id");
  check(
    services.length && versions.every((v) => v.length) && sum(versions, (v) => v.length) <= 120,
    "Supply 1–120 versions",
  );
  let constraints = blocked.map((r) => {
    let i = index.get(r.left),
      j = index.get(r.right);
    check(i !== j && versions[i]?.includes(r.a) && versions[j]?.includes(r.b), "Invalid compatibility rule");
    return { i, j, a: r.a, b: r.b };
  });
  // One code unit per service. Even giant release labels never enter visited-state keys.
  const keyFor = (state) => String.fromCharCode(...state.map((v, i) => versions[i].indexOf(v)));
  const alternateSteps = [];
  let outputChars = 0;
  function account(...values) {
    outputChars += values.reduce((n, value) => n + value.length, 0);
    check(outputChars <= 12000000, "Route details too large. Shorten labels or narrow the rollout.");
  }
  let initial = versions.map((v) => v[0]),
    queue = [{ state: initial }],
    seen = new Set([keyFor(initial)]),
    barriers = [],
    visits = 0;
  function conflict(s) {
    check(++visits * (constraints.length + 1) <= 5e6, "Search limit, simplify the matrix");
    return constraints.find((r) => s[r.i] === r.a && s[r.j] === r.b);
  }
  let remaining = 3000000;
  function bypass({ service, to: omitted }) {
    const missing = index.get(service);
    const trialQueue = [{ state: initial, steps: 0 }],
      visited = new Set([keyFor(initial)]);
    for (let item of trialQueue) {
      if (item.state.every((v, i) => v === versions[i].at(-1))) {
        const moves = [];
        for (let t = item; t.prev; t = t.prev) moves.push(t.move);
        moves.reverse();
        for (const [i, move] of moves.entries()) {
          account(service, omitted, move.service, move.from, move.to, move.service, move.to);
          alternateSteps.push({ omittingService: service, omitted, step: i + 1, ...move });
        }
        return {
          service,
          omitted,
          status: "avoidable",
          steps: item.steps,
          route: moves.map((m) => m.service + " " + m.to).join(" → "),
        };
      }
      for (const [i, list] of versions.entries())
        for (let j = list.indexOf(item.state[i]) + 1; j < list.length; j++) {
          if ((remaining -= constraints.length + 1) < 0 || visited.size >= 30000)
            return { service, omitted, status: "unverified", steps: "", route: "" };
          let v = list[j];
          if (missing === i && v === omitted) continue;
          const state = item.state.slice();
          state[i] = v;
          const key = keyFor(state);
          if (visited.has(key)) continue;
          visited.add(key);
          if (constraints.some((r) => state[r.i] === r.a && state[r.j] === r.b)) continue;
          trialQueue.push({
            state,
            steps: item.steps + 1,
            prev: item,
            move: { service: services[i].id, from: item.state[i], to: v },
          });
        }
    }
    return { service, omitted, status: "indispensable", steps: "", route: "" };
  }
  check(!conflict(initial), "Forbidden initial state");
  for (let p = 0; p < queue.length; p++) {
    let item = queue[p],
      s = item.state;
    if (s.every((v, i) => v === versions[i].at(-1))) {
      let steps = [];
      for (let t = item; t.prev; t = t.prev) steps.push(t.move);
      return {
        summary: [{ status: "reachable", steps: steps.length }],
        steps: steps.reverse(),
        bridgeReview: steps
          .filter((r) => versions[index.get(r.service)].at(-1) !== r.to)
          .map(bypass)
          .map((r) => ({ ...r, extraSteps: r.steps === "" ? "" : r.steps - steps.length })),
        alternateSteps,
        barriers,
      };
    }
    for (let [i, list] of versions.entries())
      for (let to of list.slice(list.indexOf(s[i]) + 1)) {
        let trial = s.slice();
        trial[i] = to;
        let key = keyFor(trial);
        if (seen.has(key)) continue;
        check(seen.size < 30000, "State limit reached");
        seen.add(key);
        let c = conflict(trial),
          move = { service: services[i].id, from: s[i], to };
        if (c) {
          account(move.service, move.from, move.to, services[c.i].id, c.a, services[c.j].id, c.b);
          barriers.push({
            ...move,
            pair: services[c.i].id + " " + c.a + " / " + services[c.j].id + " " + c.b,
          });
          continue;
        }
        queue.push({ state: trial, prev: item, move });
      }
  }
  return {
    summary: [{ status: "blocked", steps: 0 }],
    steps: [],
    barriers,
    bridgeReview: [],
    alternateSteps,
  };
}
