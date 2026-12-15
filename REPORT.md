# Rollout Crossing

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Find a safe order through mixed service versions, including temporary intermediate releases.**

## Who would open it

A team needs to upgrade two services that reject each other’s new version when upgraded directly. An intermediate compatibility release may bridge the gap.

## Test whether a bridge is indispensable

A working mixed-version route may pass through a bridge release that the operator can no longer obtain. The first path alone cannot establish whether the bridge is indispensable or simply the first equally short path encountered.

Added shortest-route checks that isolate the impact of losing each bridge release.

Select `bridgeReview` in **Results**. Each trial withholds a selected intermediate version. Inspect the alternate route and extra steps. An empty table means the selected route has no intermediate versions to test or the baseline is blocked.

**Worked example** — The sample cannot advance without api bridge. Adding a second compatible intermediate makes a three-step alternative possible.

## Research and comparison

* [Kubernetes · Version skew policy](https://kubernetes.io/releases/version-skew-policy/) — Permitted differences depend on which components are interacting, so validating only the desired end state misses constraints along the way.

* [GitLab · Upgrade paths](https://docs.gitlab.com/update/upgrade_paths/) — Some upgrades require intermediate versions for particular environments. Intermediate availability can be an operational constraint in its own right.

Published upgrade policies supply constraints and sometimes mandatory stops. The rehearsal enumerates forward transitions subject to recorded pair exclusions. Withholding one candidate intermediate at a time reveals what the data actually forces.

## Design and verification for version 0.2

Add a bridge dependency report. For each selected non-final intermediate, return the shortest route without it, any extra number of steps and a precise distinction between indispensable, avoidable and unverified when a work cap is reached.

Use the original breadth-first search for the normal route. For each visited bridge, repeat it while omitting that version of that service only. Retain the original starting and ending versions. Use a shared bounded probe budget and cap memoized configurations. Never label an incomplete search as impossible.

**Check this case** — Without api bridge in the sample neither service can move first. Insert a second bridge before version 2 and the original bridge becomes optional with the same three steps. A direct unblocked move needs no intermediate check. An unreachable baseline cannot have a claimed fallback.

The solver permits skipping any unlisted intermediate constraint. Its conclusions apply only to the supplied pair rules and monotonically advancing versions. Mandatory stops and rollback policies need separate validation.

**Implementation limits** — Only supplied pair exclusions and forward moves are modeled. Shared trial limits yield an explicit unverified result.

## Follow-up review

Added numbered alternate steps for each bridge that can be bypassed and made the search independent of version label length in its visited keys.

In alternateSteps, filter on omittingService and omitted, then follow step in order. Each row preserves the exact service, previous version and target version, even when a name contains an arrow.

**Regression case** — Bypassing a bridge through green → trial on API → edge returns three steps with the exact first transition. Ten services with 9,000-character labels still finish in ten steps.

Alternatives test one missing bridge at a time. Search budgets can leave a bridge unverified, and exceptionally long route details stop with an error.

## Alternate example · API gains backward compatibility

Allow API 2 to run with web 1. The plan upgrades API directly and then web in two steps, skipping the bridge.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `steps` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — List each version once, from current to target. Intermediate releases can be skipped when the compatibility rules allow a direct upgrade.

## Why build a separate tool

Search the supplied compatibility matrix and show which specific version pairs prevent a proposed step.

Try that task with [argoproj/argo-rollouts](https://github.com/argoproj/argo-rollouts) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`deployment compatibility stars:>=1000`](https://github.com/search?type=repositories&q=deployment+compatibility+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`upgrade order stars:1..999`](https://github.com/search?type=repositories&q=upgrade+order+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`services`** — id is unique, versions lists allowed versions in comma-separated order from current to target.

* **`blocked`** — left and right name services, a and b are their forbidden simultaneous versions respectively.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Start with each first version. Explore forward moves of one service at a time, including jumps over intermediates. Exclude forbidden states. Search breadth first with a state cap and retain predecessor links and blocked transitions.

## What to do with the result

Review the shortest change sequence with release owners and check the conflict witnesses. Add an intermediate version and compare reachability before scheduling a deploy.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`services`** — `id` (string), `versions` (string)

* **`blocked`** — `left` (string), `a` (string), `right` (string), `b` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`summary`** · 1 → 1 rows. `status`, `steps`.

* **`steps`** · 3 → 2 rows. `service`, `from`, `to`.

* **`bridgeReview`** · 1 → 0 rows. `service`, `omitted`, `status`, `steps`, `route`, `extraSteps`.

* **`alternateSteps`** · 0 → 0 rows. Empty in both examples.

* **`barriers`** · 2 → 1 rows. `service`, `from`, `to`, `pair`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Unlisted pairs are assumed compatible. Mixed replicas inside a service and rollback are outside this model. Validate actual transitions independently.

## Acceptance cases

A direct conflict forces a bridge when one exists. A forbidden initial state is reported. An impossible goal has no route.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Bridge route
* Dead end
* Incompatible initial
* Repeated or blank release labels cannot change the destination
* The sole bridge is required
* Alternative intermediate can serve the same purpose
* No invented requirement for direct or blocked upgrades
* An alternate step preserves spaces and arrows in the release and service
* Large repeated version labels leave the same shortest route

## Pilot before broader release

Replay a past staged upgrade and compare the number of avoidable version changes and known incompatibilities caught.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
