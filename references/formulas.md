# Cap Table Formula Reference

## Calculation basis

- Registered-capital basis: denominator equals issued registered capital.
- Share-count basis: denominator equals issued shares.
- Fully diluted basis: denominator includes only instruments included by the controlling documents.

State the basis, unit, as-of date, transaction state, and precision before calculating.

## New-money subscription

```text
Subscription price = pre-money valuation / pre-money capital or shares
Investor new capital or shares = subscription consideration / subscription price
Post total = pre total + investor issuance + pool issuance
Investor post ownership = investor post amount / post total
Capital reserve or premium = subscription consideration - nominal issuance
```

If documents fix both consideration and legal issuance, use the fixed issuance. Treat consideration divided by a displayed price as a reconciliation only.

## Shareholder roll-forward

```text
Post amount = Pre amount - Transfer-out + Transfer-in + New issuance
Post ownership = Holder post amount / Total post amount
```

Keep transfer-out and transfer-in separate even when one is zero.

## Blended mixed new-money and secondary transaction

Use only when the documents establish that total acquired capital/shares is determined by total investment and a blended valuation, or establish an equivalent acquired percentage.

Definitions:

```text
S  = pre-transaction registered capital or shares
I  = investor's total investment
Vb = blended valuation
Pn = new-share price per unit of capital/share
Po = secondary price per unit of capital/share
T  = total capital/shares acquired by the investor
O  = secondary capital/shares acquired
N  = newly issued capital/shares acquired
```

Mandatory equations:

```text
T = I * S / Vb
O = (Pn * T - I) / (Pn - Po)
N = T - O
New-money consideration = N * Pn
Secondary consideration = O * Po = I - New-money consideration
Capital reserve or premium = New-money consideration - nominal value of N
```

Equivalent input: if a target acquired percentage `q` controls, use `T = q * S` and document why the denominator is pre-transaction rather than post-transaction.

Mandatory validity conditions:

```text
Pn != Po
T >= 0
0 <= O <= T
0 <= N <= T
New-money consideration >= 0
Secondary consideration >= 0
```

Do not use this algebra if the agreements instead fix the issuance amount, secondary amount, or cash legs directly. In that case, use the fixed legal amounts and perform the equations only as a reconciliation.

## Investor group to legal-holder allocation

When an investor commitment is split among legal holders:

```text
Group investment = sum(holder investments)
Group T/O/N = sum(holder T/O/N)
Group new cash = sum(holder new cash)
Group secondary cash = sum(holder secondary cash)
```

Apply rounding at the level required by the transaction documents. Never calculate a rounded group result and independently rounded holder results without identifying the residual and its assignee.

## Seller-buyer transfer matrix

For matrix entry `M[seller,buyer]`:

```text
Buyer secondary acquisition = sum over sellers M[seller,buyer]
Seller transfer-out = sum over buyers M[seller,buyer]
Seller ending amount = Seller pre amount - Seller transfer-out + other movements
Total transfer-out = Total transfer-in
```

Perform the same row/column reconciliation for secondary consideration when the transfer agreement allocates cash by seller.

## ESOP and option pool

Pre-money pool creation:

```text
New pool = target percentage / (1 - target percentage) * existing fully diluted amount
```

Post-money pool creation:

```text
New pool = target percentage / (1 - target percentage)
           * (pre-money amount + investor issuance)
```

State who bears dilution. Do not treat an already issued employee platform as an unissued pool.

## Precision rules

1. Preserve source precision for legal inputs.
2. Maintain an exact economic layer at full spreadsheet precision.
3. Record contractual/display prices separately from calculation prices implied by exact valuations, and state which price layer determines quantities and which settles cash.
4. Maintain a legal registration layer rounded only as required by documents or registry practice.
5. Maintain a cash settlement layer using the required currency precision.
6. State whether rounding occurs per transaction, investor group, legal holder, seller, or aggregate.
7. Do not feed a displayed rounded value into a later exact calculation unless the displayed value is contractually controlling.
8. Show each residual, tolerance, and residual assignee.
9. If total investment is fixed, identify which cash leg is quantity-times-price and which leg is the residual; do not independently round both legs.

## Formula integrity

- Reference input cells; do not embed transaction terms as magic numbers.
- Use one authoritative calculation block and link scenarios or summaries to it.
- Use a consistent formula pattern across comparable rows.
- Compare formula text, actual formula, displayed result, and independent recomputation for high-impact cells.
- Scan for errors, circular references, stale external links, copied constants, duplicated calculations, and hardcoded outputs.

For the mandatory mixed-transaction workflow read `mixed-new-secondary.md`. For anti-dilution read `anti-dilution.md`.
