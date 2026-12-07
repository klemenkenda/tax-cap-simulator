# The Tax Cap Simulator

A standalone React + Vite browser app for exploring Slovenia’s contribution-cap debate over **2026–2030**. It shows how chosen assumptions change fiscal outcomes. It is not an empirical forecast, payroll calculator or recommendation on the policy.

## Run locally

Use Node.js 24 LTS (minimum 22.12) and npm:

```powershell
npm ci
npm run dev
```

Open the address printed by Vite, normally `http://127.0.0.1:5173/tax-cap-simulator/`.

```powershell
npm test
npm run build
npm run preview
```

The preview serves the production bundle at `http://127.0.0.1:4173/tax-cap-simulator/`. Deployment output is `dist/`. No server, account, API key, analytics, external fonts or runtime data service is required. Calculations run locally; Monte Carlo uses a Web Worker.

## What is included

- Dashboard with annual fiscal bridge, scenario comparisons, break-even worker count and an auditable five-year table.
- Editable assumptions, numeric controls and four presets: Grobelnik/optimistic, realistic baseline, skeptical and deliberately anti-cap biased.
- Evidence panel distinguishing verified research, source estimates, source claims, unresolved claims and adjustable assumptions.
- Bulgaria 2008 comparison: the optimistic elasticities checked against Bulgaria's flat tax (the same +18% net-of-tax shock for top earners). It covers emigration, skilled employment and income-tax revenue against pre-2008 trends and Romania, using static Eurostat data.
- One-at-a-time sensitivity analysis with displayed bounds for every input.
- Seeded Monte Carlo simulation: 1,000–20,000 draws, triangular distributions, adjustable uncertainty spread, NPV histogram, conditional positive share and annual percentile bands.
- CSV forecast export; JSON export of assumptions, forecasts, evidence and current simulation; validated JSON assumption import; shareable assumption URLs.
- Responsive layout, keyboard focus, labelled controls and data tables alongside charts.

## Model and interpretation

The model starts in **2026**, at `t = 0`, and stops in **2030**. 2026 is a hypothetical full-year intervention. It does not assert when a policy legally began. All numeric controls are assumptions. “Realistic baseline” is only a preset name.

Retention and attraction inputs are total opportunities delivered in equal cohorts over the selected ramp years, not annual inflows or guaranteed end stocks. Deadweight removes opportunities that would occur anyway. Domestic replacement reduces retained-worker gains only. Existing cohorts face annual attrition; new cohorts receive a full year of receipts. Cohort additions stop after the ramp. Fractional workers represent fiscal equivalents.

```text
retained[t] = retained[t-1] × (1-attrition)
              + (retainedOpportunities/ramp) × (1-deadweight) × (1-replacement)
attracted[t] = attracted[t-1] × (1-attrition)
              + (arrivalOpportunities/ramp) × (1-deadweight)
```

The cohort additions apply only while `t < ramp`. Percent inputs are converted to fractions.

```text
workers[t] = retained[t] + attracted[t]
receipts[t] = workers[t] × contribution × (1+receiptGrowth)^t / 1000
indirect[t] = receipts[t] × spillover
services[t] = workers[t] × serviceCost × (1+receiptGrowth)^t / 1000
staticLoss[t] = cost2026 × (1+costGrowth)^t
net[t] = receipts[t] + indirect[t] - services[t] - staticLoss[t]
         - implementation - displacement
NPV = sum(net[t] / (1+discount)^t)
```

Fiscal quantities above are €m; per-worker inputs are €k. Annual and cumulative balances are nominal. NPV is discounted to the 2026 reference period with the nominal discount rate. The static loss is net of whatever offsets the user assumes; the model adds no second consumption-VAT offset. Per-worker receipts are after the cap. Indirect fiscal uplift is a speculative public-revenue proxy, not a measured GDP multiplier. Cost growth combines wage effects and expanding eligibility without a wage-distribution microsimulation.

Annual break-even divides all modelled non-worker costs by the net fiscal yield per effective additional worker. It is not cumulative recovery of prior losses. If yield is nonpositive, no finite worker break-even is reported.

## Evidence and source audit

Audited **7 December 2026**. [The source audit](docs/SOURCE_AUDIT.md) records verification and unresolved calibration. Sources are linked inside the app. They are static references, not a live feed.

The original [Grobelnik article](https://grobelnik.github.io/web/butalci-razvojna-kucma.html) was retrieved successfully from both its published path and public repository. Its root homepage returned 404. The app reproduces the article’s mature-year arithmetic separately from the interactive forecast. The optimistic preset uses its worker counts as illustrative assumptions, but does not reproduce its distinct retention/arrival yields or its exact time path.

The [Razvojnik comparison](https://www.razvojnik.si/razvojna-kapica-ocena-izpada-instituta-razvojnik-je-za-vec-kot-100-milijonov-nizja-od-ocene-fiskalnega-sveta/) and [Fiscal Council analysis](https://www.fs-rs.si/wp-content/uploads/2026/09/Analiza_ZIURS_sep_26.pdf) provide **2027 estimates**, not 2026 measurements. Choosing those amounts for the 2026 input is explicitly an assumption, not a sourced backcast.

## Uncertainty

For every parameter, bounds are:

```text
width = max(abs(current), parameterFloor) × spread/100
low = max(controlMinimum, current - width)
high = min(controlMaximum, current + width)
```

Floors are explicit in `src/model/parameters.js` and keep zero-centred parameters testable. Sensitivity shows low/high endpoints and resulting five-year NPV, holding all other inputs fixed. Monte Carlo samples independent triangular distributions with those bounds and current values as modes. Ramp years are rounded to the nearest integer. A sampled parameter set stays fixed across its five-year path. The seed reproduces the draws.

**These are judgemental stress distributions, not estimated confidence intervals.** A positive share of draws is conditional on the distributions, not the real-world probability of policy success. Correlations, common macro shocks, model-form uncertainty, welfare and distributional impacts, general equilibrium, wage bargaining and the rest of the intervention package are omitted. Increasing the draw count does not resolve these omissions.

JSON import restores validated assumptions only. It does not restore simulation settings or a prior result. Share links carry assumptions only. JSON export includes all current settings and excludes stale simulation results. CSV contains exact unrounded model values; UI rounding is for display.

## Publish on GitHub Pages — only after approval

GitHub access was verified through `gh auth status` as `klemenkenda`. The GitHub plugin itself was not installed. Repositories were inspected read-only, and `klemenkenda/tax-cap-simulator` did not exist at inspection time. No remote repository, push or publication was performed during preparation.

The project is prepared as a separate local Git repository on `main`. Review it before running the following commands. Creating a public repository and pushing its code makes that code public.

1. In a terminal, change into this project folder and check `git status`.
2. Authenticate if needed: `gh auth login`.
3. If there is no initial commit yet, create it:

```powershell
git add .
git commit -m "Build transparent 2026–2030 tax cap simulator"
```

4. Create the empty public destination and configure the remote (no push yet):

```powershell
gh repo create klemenkenda/tax-cap-simulator --public --description "Transparent contribution-cap scenarios for 2026–2030"
git remote add origin https://github.com/klemenkenda/tax-cap-simulator.git
```

If `origin` already exists, verify it with `git remote -v`; do not add it again. If the repository has since been created, inspect it before proceeding; do not overwrite existing work.

5. After approving publication, push:

```powershell
git push -u origin main
```

6. On GitHub, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. If the first workflow ran before Pages was enabled, rerun it from **Actions → Test, build and deploy Pages → Run workflow**.
7. Wait for the workflow to succeed. The expected site is `https://klemenkenda.github.io/tax-cap-simulator/`.

The workflow tests and builds pull requests without deployment, and deploys `main` pushes or manual runs. Its deployment job uses the `github-pages` environment. To require approval for every deployment, configure that environment’s protection rules where supported by your GitHub plan.

For another account, change the owner in the commands. For another repository name or a root/custom-domain site, update `base` in `vite.config.js` before building. The current `/tax-cap-simulator/` base is required for this project-site path. No client-side router is used, so tab changes do not introduce nested URLs requiring Pages rewrites.

Reference: [Vite static deployment](https://vite.dev/guide/static-deploy.html), [GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification

```powershell
npm test
npm run build
```

Model tests cover hand-calculated fiscal bridges, cohort timing, counterfactual adjustments, nonpositive break-even yield, preset reconciliation, bounded sensitivity, seeded Monte Carlo, zero-spread equivalence and invalid inputs.

Browser checks use Playwright against the production preview:

```powershell
npx playwright install chromium
npm run test:browser
```

See `tests/browser.spec.js` for workflow coverage. The browser test command builds the app and starts its own preview server.

## Project layout

```text
src/App.jsx                     Interface and scenario controls
src/components/Charts.jsx       SVG charts with tables for inspection
src/model/parameters.js         Assumptions, bounds and presets
src/model/calculations.js       Five-year fiscal model and sensitivity
src/model/monteCarlo.js         Seeded triangular sampling
src/model/simulation.worker.js  Background simulation
src/data/sources.js             Source classifications and audit
docs/SOURCE_AUDIT.md             Evidence limitations
tests/                          Model and browser tests
.github/workflows/deploy.yml    Test, build and GitHub Pages deployment
```
