# Transaction-Schedule Cap Table Layout

## Recommended sheets

1. `输入与口径` — controlling terms, sources, units, precision, tolerances, and as-of state.
2. `交易分配` — authoritative investor-level allocation calculations.
3. `持股主体映射` — investor group to legal-holder allocation, if applicable.
4. `老股转让矩阵` — seller-by-buyer capital/share and consideration matrices, if applicable.
5. `状态桥接` — holder roll-forward across each transaction state.
6. `投后股权结构` — agreement-ready final legal-holder schedule.
7. `检查` — readable tie-outs, tolerances, sources, and model status.
8. `完全摊薄后` — optional; only when relevant instruments exist.
9. `反摊薄计算` — required when a financing triggers or may trigger anti-dilution.

Smaller ordinary transactions may combine sheets, but must preserve the same logical separation.

## State registry

Create a registry for every sheet and material table:

```text
Sheet/table name
Role: input / authoritative calculation / scenario / intermediate / final
As-of point
Included transaction steps
Calculation basis and unit
Authoritative upstream source
Downstream consumers
Status: active / superseded / archived
```

There must be only one authoritative source for each material transaction term or calculated output. A final sheet title must describe all included investors and the actual closing state.

## 输入与口径

Include:

- source document, clause/table, version, and date;
- registered-capital/share basis and unit;
- pre-transaction amount and valuation inputs;
- new-share and secondary prices, including exact versus contractual/display status;
- investor commitments and controlling allocation rule;
- legal registration, cash, and display precision;
- residual policy and tolerance;
- transaction sequence and state definitions.

## 交易分配

One row per controlling allocation unit, normally investor group or legal holder:

```text
Investor/group ID
Total investment I
Pre amount S
Blended valuation Vb or target percentage
Total acquired T
New price Pn
Secondary price Po
Secondary acquired O
New issuance N
New-money consideration
Secondary consideration
Capital reserve/premium
Rounding residuals
Source/status
```

For blended transactions use the equations in `mixed-new-secondary.md` and show both exact and legal rounded layers.

## 持股主体映射

Use when an economic investor group is implemented through multiple legal holders:

```text
Investor group
Legal holder
Allocation basis
Investment amount
Total acquired
Secondary acquired
New issuance
New-money consideration
Secondary consideration
Residual assignment
```

Show group expected totals, sum of legal holders, and difference for every numeric field.

## 老股转让矩阵

Create two aligned matrices when consideration is allocated by seller:

- capital/share transfer matrix;
- secondary consideration matrix.

Rows are sellers; columns are buyer legal holders. Show seller pre amount, transfer-out total, ending amount, buyer required acquisition, column total, and difference. Never use a single aggregate transfer check as a substitute for row and column checks.

## 状态桥接

Use one row per legal holder and separate columns for each event:

```text
Pre-transaction
New issuance
Transfer-out
Transfer-in
Post-financing
Anti-dilution adjustment, if any
Later transfers, if any
Final legal state
```

For every state show holder amount, ownership, and total-company amount.

## 投后股权结构

Use one row per legal holder:

```text
序号
股东姓名/名称
投前注册资本/股份
老股转让减少
老股受让增加
新增注册资本/股份
投后注册资本/股份
投后持股比例
完全摊薄后持股比例
备注
```

Formula pattern:

```text
投后金额 = 投前金额 - 转让减少 + 受让增加 + 新增金额
投后持股比例 = 投后金额 / 投后总额
```

The final schedule must link to the authoritative state bridge, not reproduce calculations with embedded constants.

## 检查

Use columns `检查事项 / 实际值 / 应有值 / 差异 / 容差 / 状态 / 修复提示 / 来源`.

At minimum include:

- source shareholder-register tie-out;
- ownership total at every state;
- investor total investment and acquired amount;
- separate new-money and secondary cash tie-outs;
- new issuance and post-total roll-forward;
- capital reserve/premium;
- investor-group to legal-holder tie-outs;
- transfer-matrix buyer columns and seller rows;
- seller ending holdings and negative-balance check;
- exact/display price and implied valuation reconciliation;
- registration and cash rounding residuals;
- formula errors, magic numbers, duplicated calculation blocks, and stale links;
- state-registry completeness and final-sheet title/scope consistency.

When anti-dilution applies, include every dedicated check in `anti-dilution.md`.

## Style

- Dark blue title rows with white text; light blue headers.
- Yellow fill and blue font for editable inputs.
- Black font for formulas and green font for same-workbook links.
- Strong top border on totals and visible status cells.
- Four to six decimals for registered capital, matching the legal source.
- Four decimals for legal ownership percentages unless the source requires otherwise.
