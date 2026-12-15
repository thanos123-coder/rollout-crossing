# Rollout Crossing

Find a safe order through mixed service versions, including temporary intermediate releases.

A team needs to upgrade two services that reject each other’s new version when upgraded directly. An intermediate compatibility release may bridge the gap.

## Test whether a bridge is indispensable

Added shortest-route checks that isolate the impact of losing each bridge release. The sample cannot advance without api bridge. Adding a second compatible intermediate makes a three-step alternative possible.

Added numbered alternate steps for each bridge that can be bypassed and made the search independent of version label length in its visited keys.

![Rollout Crossing offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `bridgeReview` in Results. Each trial withholds a selected intermediate version. Inspect the alternate route and extra steps. An empty table means the selected route has no intermediate versions to test or the baseline is blocked.

In alternateSteps, filter on omittingService and omitted, then follow step in order. Each row preserves the exact service, previous version and target version, even when a name contains an arrow.

Only supplied pair exclusions and forward moves are modeled. Shared trial limits yield an explicit unverified result. Alternatives test one missing bridge at a time. Search budgets can leave a bridge unverified, and exceptionally long route details stop with an error.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**API gains backward compatibility** — Allow API 2 to run with web 1. The plan upgrades API directly and then web in two steps, skipping the bridge.

Choose **Compare examples** to load the second case and inspect `steps`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

List each version once, from current to target. Intermediate releases can be skipped when the compatibility rules allow a direct upgrade.

## Input reference

- **`services`** · id is unique, versions lists allowed versions in comma-separated order from current to target.
  
  Headers — `id`, `versions`
- **`blocked`** · left and right name services, a and b are their forbidden simultaneous versions respectively.
  
  Headers — `left`, `a`, `right`, `b`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `summary` · 1 sample rows
- `steps` · 3 sample rows
- `bridgeReview` · 1 sample rows
- `alternateSteps` · 0 sample rows
- `barriers` · 2 sample rows

First row of `bridgeReview` from the included example

```json
{
  "service": "api",
  "omitted": "bridge",
  "status": "indispensable",
  "steps": "",
  "route": "",
  "extraSteps": ""
}
```

Review the shortest change sequence with release owners and check the conflict witnesses. Add an intermediate version and compare reachability before scheduling a deploy.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv bridgeReview
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace services=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `rollout-crossing --demo`. Remove it with `npm uninstall --global rollout-crossing`.

## Method and limits

Start with each first version. Explore forward moves of one service at a time, including jumps over intermediates. Exclude forbidden states. Search breadth first with a state cap and retain predecessor links and blocked transitions.

Unlisted pairs are assumed compatible. Mixed replicas inside a service and rollback are outside this model. Validate actual transitions independently.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
