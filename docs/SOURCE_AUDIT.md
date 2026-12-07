# Evidence audit · 7 December 2026

## Original article

**Located and read:** [Kako so Butalci premagali sveto fovšijo, nataknili razvojno kučmo in ugnali Tepanjčane](https://grobelnik.github.io/web/butalci-razvojna-kucma.html). Retrieved published HTML and [repository version](https://github.com/grobelnik/web/blob/748e015a2efdffd5e7a89d2b1af4e2daaca23bac/butalci-razvojna-kucma.html), commit `748e015a2efdffd5e7a89d2b1af4e2daaca23bac`. The homepage was insufficient; the article lives under `/web/`.

Notes 19–20 contain the migration and mature annual fiscal claim. Notes 15–16 contain the team-loss construction. The scenario arithmetic is internally consistent:

```text
630 × €217,750 + 1,000 × €148,870 − €147,000,000
= €139,052,500 annually at maturity
```

This verifies the calculation conditional on inputs, not its causal assumptions. It is not a five-year cumulative surplus. The separate arithmetic panel preserves that distinction. The interactive optimistic preset is a deliberately different, common-yield scenario with explicit timing and adjustments.

## Primary research relevant to the model

| Source | Verified finding / scope | Limit on the article-to-model inference |
|---|---|---|
| [Kleven, Landais & Saez (2013), AER](https://www.aeaweb.org/articles?id=10.1257/aer.103.5.1892) | Football players; abstract gives foreign location elasticity around 1 and domestic around 0.15. | Not a general sample of European skilled workers. Neither figure establishes a domestic Slovenian response of 0.25. |
| [Akcigit, Baslandze & Stantcheva (2016), AER](https://www.aeaweb.org/articles?id=10.1257/aer.20150237) | Superstar inventors; preferred domestic elasticity around 0.03 and foreign around 1. | Different populations, tax changes and denominators; does not identify the assumed 630/1,000 counts. |
| [Jaravel, Petkova & Bell, accepted manuscript for 2018 AER](https://eprints.lse.ac.uk/87653/1/Jaravel_Capital%20and%20Innovation_Accepted.pdf) | Premature co-inventor death; abstract reports about −4% earnings and −15% citation-weighted patents after eight years. | The article’s claim of 15–20% losses in both wages and productivity is not established by that abstract. Relocation is a different treatment. Fiscal revenue is a different outcome. |
| [Moretti (2010), Local Multipliers](https://www.aeaweb.org/articles?id=10.1257/aer.100.2.373) | Local employment spillovers from tradable-sector activity. | The exact “AER 2011” citation in the article remains unresolved. No verified derivation of the chosen 0.25 fiscal adjustment was identified. |

The literature supports considering behavioural responses and team effects. It does not establish that the specific joint assumptions in this application are an empirical forecast.

## Cost estimates

- [Razvojnik, 5 November 2026](https://www.razvojnik.si/razvojna-kapica-ocena-izpada-instituta-razvojnik-je-za-vec-kot-100-milijonov-nizja-od-ocene-fiskalnega-sveta/): €161m 2027 loss before its consumption-VAT feedback, €147m after it. Its selected migration response is zero and later-year estimates omit growing beneficiary counts.
- [Fiskalni svet, September 2026](https://www.fs-rs.si/wp-content/uploads/2026/09/Analiza_ZIURS_sep_26.pdf): Table 1.1 on printed page 4 gives €265m for the cap in 2027. Its assumptions on printed pages 5–6 include income-tax offsets and omit government-employer savings. Package-wide dynamic findings are not cap-specific predictions.

These are model estimates, not observed losses. €147m and €265m differ in methodology and VAT treatment. The app does not present them as directly interchangeable measurements. All 2026 cost controls are chosen assumptions, with no automatic backcast.

## Remaining gaps and boundaries

No verified Slovenian causal calibration was found for the article’s 75% domestic-disruption / 25% whole-team-relocation weights, migration counts, or indirect fiscal receipts. The 18% average net-rate change in note 19 is not independently calibrated here. The paper abstracts do not support treating marginal net-retention changes as an average migration response without further population and tax-base data.

Salary examples, legal thresholds, current legal status, AI theory, education costs and other contextual assertions in the article were not independently audited and are not numeric model inputs. This tool is a fiscal scenario exploration; it does not offer a legal or payroll calculation. The prior chat’s attribution to Azoulay was not carried forward: the identified article cites Jaravel et al. for its relevant death-of-collaborator claim.

All scenario values, uncertainty floors and sampling choices are openly editable modelling assumptions. An unverified input is never relabelled as a fact because it appears in a preset or because its arithmetic reconciles.
