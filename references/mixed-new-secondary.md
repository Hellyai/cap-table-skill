# Blended New-Money and Secondary Transaction Audit

## Purpose and boundary

Use this protocol when one investor commitment is allocated between newly issued capital/shares and transferred old capital/shares under a controlling blended valuation, acquired percentage, or equivalent equation.

This workflow is deliberately low-discretion. Do not use it simply because a transaction contains both new and old shares. If the documents directly fix the two legs, those fixed legal amounts control and the algebra below is only a reconciliation.

## 1. Establish controlling terms

Record each item with source, status, unit, and precision:

- pre-transaction registered capital or shares `S`;
- investor total investment `I`;
- blended valuation `Vb`, or controlling acquired percentage;
- new-share price `Pn`;
- secondary price `Po`;
- whether prices are exact, contractually rounded, or merely displayed;
- the explicit calculation-price basis: exact price or valuation divided by `S`;
- investor-group and legal-holder allocation rules;
- seller identities, transfer amounts, and consideration allocation;
- registration, currency, and ownership-percentage precision;
- which cash leg is calculated from rounded legal quantity times settlement price and which leg absorbs the cash residual;
- residual assignment and tolerance;
- transaction sequence and final as-of state.

If a controlling item is absent, mark it `待核实`. Do not silently solve it from a circular cap-table output.

## 2. Mandatory allocation equations

For each controlling allocation unit:

```text
T = I * S / Vb
O = (Pn * T - I) / (Pn - Po)
N = T - O
Cnew = N * Pn
Cold = O * Po = I - Cnew
Capital reserve = Cnew - nominal value of N
```

Where:

- `T` is total acquired capital/shares;
- `O` is acquired old capital/shares;
- `N` is newly issued capital/shares;
- `Cnew` is new-money consideration;
- `Cold` is secondary consideration.

If a target acquired percentage `q` controls, substitute the document-defined formula for `T`. State whether `q` applies to pre-transaction or post-transaction capital.

## 3. Hard validity gates

Stop and report an invalid setup if any applies:

- `Pn = Po` while the split is not otherwise fixed;
- any price or valuation required by the formula is non-positive;
- `T`, `O`, `N`, `Cnew`, or `Cold` is negative;
- `O > T` or `N > T`;
- investor cash legs do not sum to total investment within cash tolerance;
- calculated acquisition conflicts with a fixed legal amount beyond tolerance.

Do not convert an invalid result into zero or a positive amount with `MAX`, `ABS`, or hidden overrides.

## 4. Precision layers

Maintain three explicit layers:

1. **Exact calculation layer** — full precision and the contractually selected calculation price, which may be valuation divided by `S`.
2. **Contract/display layer** — rounded prices and amounts as written or displayed in documents.
3. **Legal settlement layer** — registrable capital/share amounts and currency-rounded consideration. If settlement uses displayed prices, apply them only after the registrable amount is determined.

For every rounded output show:

- unrounded value;
- rounded value;
- rounding level: transaction, group, legal holder, seller, or aggregate;
- residual;
- tolerance;
- residual assignee or contractual treatment.

When total investment is fixed, document the cash residual leg explicitly. For example, if secondary cash equals rounded old capital times the secondary settlement price, new-money cash must equal total investment minus secondary cash. Do not independently round both cash legs and then overwrite their sum.

Never reuse a display-only price as an exact price unless the document makes it controlling.

## 5. Investor group and legal-holder mapping

Determine whether documents allocate first at investor-group level or legal-holder level.

- If group-level amounts control, calculate the group first, allocate its legal amounts to holders, and explicitly assign residuals.
- If holder-level commitments control, calculate holders first and sum them to the group.
- In either case, show group expected totals, holder sums, and differences for investment, `T`, `O`, `N`, `Cnew`, and `Cold`.

Do not hide a group split in formulas such as `0.6`, `0.4`, or fixed commitment numbers. Put the allocation percentages or amounts in named input cells with sources.

## 6. Seller-buyer transfer matrix

Construct a matrix with seller rows and buyer legal-holder columns.

Required column checks:

```text
sum seller transfers to buyer = buyer's computed O
sum seller consideration from buyer = buyer's computed Cold
```

Required row checks:

```text
sum buyer transfers from seller = seller's contractual transfer-out
seller ending amount = seller pre amount - seller transfer-out + other movements
seller ending amount >= 0
```

Required aggregate checks:

```text
total transfer-out = total transfer-in
total seller consideration = total buyer secondary consideration
```

Where transfer consideration is fixed by agreement, use it as the legal cash value and reconcile it to amount times price rather than overwriting it.

## 7. Capital roll-forward and capital reserve

```text
Post total capital/shares = Pre total + sum(N) + other issuances
Holder post amount = Pre amount - Transfer-out + Transfer-in + New issuance
Post ownership = Holder post amount / Post total
Capital reserve = Cnew - nominal amount credited to capital/share capital
```

Secondary consideration is paid to sellers and must not be included in company capital reserve.

## 8. State registry and single source of truth

Classify every material sheet/table as input, authoritative calculation, scenario, intermediate, or final. Record its as-of point, included events, upstream source, and status.

Mandatory rules:

- one authoritative calculation block per material output;
- scenario and summary sheets link to the authoritative block;
- superseded sheets are visibly labeled and excluded from final links;
- final-sheet title and notes identify the actual investors and closing state;
- no final output depends on unexplained embedded constants.

## 9. Mandatory audit checks

Report each check with actual, expected, difference, tolerance, status, and source:

1. pre-transaction register;
2. investor total investment;
3. acquired amount `T`;
4. old amount `O` and new amount `N`;
5. new-money and secondary cash legs;
6. capital reserve;
7. group-to-holder mapping;
8. every buyer column in the transfer matrix;
9. every seller row and seller ending amount;
10. aggregate transfer amount and consideration;
11. post-capital roll-forward;
12. final holder amounts and 100% ownership total;
13. exact versus displayed price and implied valuation differences;
14. registration and cash rounding residuals;
15. formula errors, hardcodes, magic numbers, duplicated calculations, and stale external links;
16. state-registry completeness and final-sheet scope/title.

## 10. Conclusion format

Separate conclusions into:

- **Mathematically correct** — equations and tie-outs pass.
- **Internally consistent but document-dependent** — arithmetic passes but a controlling term or allocation source is missing.
- **Incorrect** — a formula, amount, transfer, cash leg, or state roll-forward fails.
- **Presentation/control weakness** — numbers may pass, but hardcodes, duplicate blocks, state ambiguity, or misleading labels create audit risk.

List every unresolved legal or source assumption as `待核实`.
