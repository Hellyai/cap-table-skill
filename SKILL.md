---
name: captable
description: Build, explain, audit, or template financing capitalization tables. Use for registered-capital or share-count cap tables, valuations, new-money subscriptions, secondary transfers, mixed new-money and secondary transactions under a blended valuation, investor-group to legal-holder allocations, seller-buyer transfer matrices, ESOP or option pools, fully diluted ownership, dilution, post-financing ownership, transaction schedules, and agreement-driven anti-dilution audits using triggering-issuance pre-issuance OS and explicit new-share versus secondary-share treatment.
---

# Captable Skill

Use this skill for financing cap tables, especially PRC-style registered-capital schedules. Keep ordinary cap-table work flexible. Route mixed new/secondary allocations and agreement-driven anti-dilution through their own low-discretion workflows.

## Select the workflow

1. Use the **ordinary workflow** for a simple new-money subscription, simple secondary transfer, ESOP, option pool, fully diluted schedule, or general post-financing cap table.
2. Use the **blended mixed-transaction workflow** when one investment amount buys both newly issued capital/shares and transferred old capital/shares, especially when a blended valuation or target acquired percentage determines the allocation.
3. Use the **agreement-driven anti-dilution workflow** whenever a down round, price adjustment, compensatory issuance, compensatory transfer, cash compensation, or anti-dilution clause appears.
4. Run all applicable workflows when a transaction combines these features, but keep each calculation block and state separate.

## Ordinary workflow

1. State the basis: registered capital, issued shares, or fully diluted.
2. Separate controlling inputs, editable assumptions, formulas, and final outputs.
3. Reconcile consideration, valuation, price, issuance, transfers, ESOP, and final ownership.
4. Keep material derived cells formula-driven and use one source of truth for each transaction term.
5. Produce a legal-holder schedule and a visible checks section.
6. Read `references/formulas.md` and `references/transaction-layout.md`.

## Blended mixed-transaction workflow

Treat this as a low-discretion allocation and legal-register audit. Read `references/mixed-new-secondary.md` completely before calculating or auditing.

1. Identify the controlling allocation relationship. Do not infer a blended-valuation allocation merely because both new and old shares exist.
2. Freeze the exact contractual inputs: pre-transaction capital/shares, total investment, blended valuation or target acquired percentage, new-share price, secondary price, legal precision, and allocation hierarchy.
3. Calculate acquired amount, secondary amount, new issuance, and the two cash legs using the mandatory equations in the reference.
4. Keep exact economic values separate from contractual/display prices and legally registrable rounded amounts.
5. If an investor group is split among legal holders, calculate at the level required by the documents and reconcile both group and legal-holder levels.
6. Build a seller-by-buyer transfer matrix. Each buyer column must tie to its computed secondary acquisition; each seller row must tie to transfer documents and ending holdings.
7. Maintain an explicit state registry. Label every sheet or table as input, scenario, intermediate, or final; state the as-of point and transaction sequence.
8. Reconcile capital reserve/premium, cash consideration, capital roll-forward, and final ownership.
9. Scan formulas for embedded transaction constants, duplicated calculation blocks, stale scenario sheets, and misleading final-sheet titles.
10. When useful, run `scripts/mixed_new_secondary_calc.mjs` as an independent cross-check. The workbook must still contain auditable formulas and source links.

## Agreement-driven anti-dilution workflow

Treat this as a low-discretion legal calculation. Read `references/anti-dilution.md` completely before calculating or auditing.

1. Extract the controlling clause, definitions, exclusions, consents or waivers, protected tranches, remedy election, obligor, timing, and rounding rules.
2. Build a trigger matrix by protected tranche and later issuance. Keep different original or then-effective prices separate.
3. If the agreement defines OS as the company's registered capital/shares before the new issuance, use the triggering issuance's actual pre-issuance amount. For the same triggering issuance, use the same OS for every protected tranche. Do not substitute a protected investment round's historical post-investment capital.
4. Separate new issuance from secondary transfer. Existing old shares are already included in pre-issuance OS, but secondary-transfer quantity and consideration do not enter NS or NP. Do not compensate shares acquired by secondary transfer unless the controlling documents expressly extend anti-dilution protection to them.
5. Use the agreement-defined formula and actual legal inputs. Use actual NS, not NP divided by a rounded displayed price.
6. For sequential triggering rounds, use each round's own pre-issuance OS and carry the prior full-precision adjusted price forward. A prior compensatory issuance increases a later round's OS if completed before that round; a compensatory transfer or cash payment does not.
7. Separate exact economic entitlement from the legally registrable rounded amount and state whether rounding is per tranche, per investor, or aggregate.
8. Model the selected remedy correctly: issuance changes the total; shareholder transfer does not; cash compensation does not change the cap table.
9. Separate pre-financing, post-financing/pre-adjustment, post-adjustment, and later-transfer states.
10. Report numerical correctness separately from contractual implementation conditions. Mark unsupported assumptions as `待核实`.
11. When useful, run `scripts/anti_dilution_calc.mjs` for an independent cross-check. Use the default `trigger-round` OS policy. Use `tranche-specific` only when the controlling agreement expressly defines a different historical OS basis and provide its source.

## Source hierarchy for audits

Use this order unless controlling documents specify otherwise:

1. signed investment/shareholder agreements and amendments;
2. investor notices, consents, waivers, and remedy elections;
3. capital increase and transfer agreements, resolutions, articles, and shareholder register;
4. cap-table source inputs;
5. implied values derived from displayed prices or percentages.

If only a workbook is available, limit the conclusion to internal arithmetic, formula integrity, and stated-assumption consistency.

## Required checks

Always check:

- source register ties to pre-transaction capital/shares;
- ownership totals equal 100% at every declared state;
- transfer-out equals transfer-in and no seller transfers more than it owns;
- consideration ties separately to new-money and secondary legs;
- issuance ties to investor subscriptions and pool issuances;
- post total equals pre total plus net issuance;
- no holder or transaction leg is negative;
- implied prices and valuations tie to stated terms within declared tolerances;
- capital reserve/premium equals new-money consideration less nominal issuance;
- investor-group totals tie to their legal-holder allocations;
- seller rows and buyer columns in the transfer matrix both tie;
- formulas, displayed values, and independently recomputed values agree;
- summary/final sheets link to authoritative calculations instead of duplicating hardcoded outputs;
- every output sheet has a correct state label, as-of point, and scope.
- every triggering-round OS ties to the company's legal capital/share state immediately before that issuance;
- every protected tranche uses the same OS for the same triggering issuance when the agreement defines OS as pre-issuance capital/shares;
- existing old shares are included once in OS, while secondary-transfer quantity and consideration are excluded from NS and NP;
- shares acquired by secondary transfer are excluded from the protected compensation base unless express contractual protection is cited;
- sequential calculations use actual NS and carry full-precision adjusted prices forward.

For blended mixed transactions and anti-dilution, also run every check in the applicable dedicated reference.

## Output modes

Default to `dual-use`:

Read `references/output-style.md` and start Excel deliverables from `assets/CapTable-脱密输出范本.xlsx` unless the user specifies another format. The default workbook presents any applicable investor scenario, the full-round post-closing legal-holder schedule, and the calculation logic in this order.

- **Internal calculation view:** source-rich, formula-driven, full precision, scenarios, transfer matrix, mappings, state registry, and checks.
- **Agreement schedule view:** concise, one row per legal holder, using agreed registration precision.

Never silently mix pre-closing, post-financing, post-anti-dilution, and post-transfer states.

## Resources

- `references/formulas.md`: ordinary and mixed-transaction formulas and precision rules.
- `references/output-style.md`: default Excel page order, column order, visual formatting, and delivery checks.
- `assets/CapTable-脱密输出范本.xlsx`: sanitized, formula-linked example workbook.
- `references/transaction-layout.md`: workbook structure, legal schedule, transfer matrix, mappings, and state registry.
- `references/mixed-new-secondary.md`: mandatory protocol for blended new-money plus secondary transactions.
- `references/anti-dilution.md`: mandatory protocol for agreement-driven anti-dilution.
- `scripts/build_template.mjs`: copies the sanitized starter workbook to a new output file.
- `scripts/mixed_new_secondary_calc.mjs`: deterministic mixed-transaction allocation and tie-out checker.
- `scripts/anti_dilution_calc.mjs`: deterministic sequential weighted-average adjustment checker.
