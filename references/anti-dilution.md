# Agreement-Driven Anti-Dilution Audit

Use this protocol whenever a cap table or transaction may involve a down round, price adjustment, compensatory issuance, compensatory transfer, or cash compensation. Follow the steps in order. Do not replace agreement definitions with generic market conventions.

## 1. Establish the controlling terms

Extract and cite:

- protected investors and each protected investment tranche;
- original price or then-effective adjusted price;
- triggering securities and excluded issuances;
- consent, waiver, or amendment requirements;
- adjustment formula and every defined variable;
- treatment of sequential issuances;
- remedy options and who elects;
- obligor or transferor;
- implementation timing and conditions;
- tax and cost allocation;
- rounding or registration precision.
- exact OS definition and whether it expressly means the company's registered capital/shares immediately before the triggering issuance;
- treatment of new subscriptions versus shares acquired by secondary transfer.

If a material term is missing, mark it `待核实`. Do not infer a waiver, remedy election, transferor, or rounding rule.

## 2. Build the trigger matrix

Create one row for every protected tranche and later issuance:

```text
Investor
Protected tranche
Acquisition type: new subscription / secondary transfer / other
Expressly protected by the agreement?
Original/effective price before issuance
Later issuance
Actual issuance price
Excluded issuance?
Consent or waiver?
Trigger status
Source clause/document
```

Evaluate the trigger using the agreement. Do not assume all shares held by one investor share the same protected price or rights.

## 3. Freeze the OS policy before calculating

OS is a high-risk defined input. Build an OS-basis matrix with one row for every triggering issuance and cross-reference every protected tranche:

```text
Protected investor
Protected investment tranche
Triggering issuance
Trigger-round pre-issuance capital
OS used
Source and explanation
```

When the agreement states that OS is the company's registered capital/shares before the new issuance, apply the **trigger-round policy**:

1. OS is the company's actual registered capital/shares immediately before the triggering issuance.
2. The same triggering issuance has one OS for all protected tranches, even when their OCPs and investment dates differ.
3. Do not use each protected tranche's historical post-investment capital as OS.
4. For the next triggering round, update OS to the company's actual capital/share state immediately before that next issuance.

Use another OS basis only when the controlling agreement or amendment expressly defines it. Do not treat a spreadsheet convention, prior calculation, or differing historical post-round capital as sufficient authority. If the clause is ambiguous, mark OS `待核实` and show separately labeled scenarios rather than selecting a historical basis silently.

Mandatory guardrails:

- For a clause defining OS as pre-issuance capital/shares, never assign different OS values to protected tranches adjusted against the same triggering issuance.
- Reconcile OS to the legal cap table immediately before each triggering issuance.
- For sequential triggering issuances, map OS explicitly for every trigger and use the same mapped OS across its protected tranches.
- Do not change OS policy between workbooks or transaction states without a sourced explanation.

## 4. Separate new shares and old shares

Use these rules unless the controlling documents expressly state otherwise:

1. Existing old shares form part of the company's pre-issuance registered capital/shares and are already included once in OS.
2. A secondary transfer does not change company capital. Do not add transferred old-share quantity to NS.
3. Secondary-transfer consideration is paid to the seller, not the company for the new issuance. Do not add it to NP.
4. Shares acquired by secondary transfer do not receive anti-dilution compensation merely because they are held by a protected investor. Include them in the protected entitlement only if the agreement expressly grants protection to those shares or their acquisition consideration.
5. Do not confuse inclusion in OS with entitlement to compensation. An old share may be included in OS while remaining outside the investor's protected compensation base.
6. In a mixed new-money and secondary transaction, maintain separate new-subscription and secondary-transfer rows and cite the protection status of each.

## 5. Use actual legal inputs

For a broad-based weighted-average clause of the form:

```text
Adjusted price = OCP × (OS + NP / OCP) / (OS + NS)
```

use:

- `OCP`: the protected tranche's price effective immediately before the issuance;
- `OS`: the registered capital/share amount selected by the frozen OS policy above;
- `NP`: the actual total consideration for the triggering issuance;
- `NS`: the actual registered capital/shares issued in the triggering issuance.

Mandatory rules:

1. Use the actual legal `NS` when available.
2. Do not substitute `NP / displayed new price` for actual `NS`.
3. Calculate `NP / NS` separately as an implied-price check.
4. Keep units consistent. Converting both capital and money by the same scale is acceptable; mixing yuan, ten-thousand yuan, shares, and registered-capital units is not.
5. Document whether `OS` includes reserved options, warrants, convertibles, or other instruments.
6. Reconcile NP and NS to the new-issuance leg only. Show secondary consideration and transferred old shares separately as excluded audit inputs.
7. If a workbook uses different OS values for protected tranches facing the same triggering issuance, treat it as a mandatory exception unless an express contractual definition supports the difference.

For full-ratchet or another formula, use that exact contractual formula and adapt the same source, precision, and remedy controls.

## 6. Roll sequential rounds forward

Process triggering rounds chronologically for each protected tranche:

```text
OCP at round 1 = contractual original price
Adjusted price at round 1 = formula using round-1 inputs
OCP at round 2 = full-precision adjusted price at round 1
Adjusted price at round 2 = formula using round-2 inputs
```

Never carry forward a displayed, truncated, or manually retyped value. Keep the original price, every intermediate adjusted price, and the final adjusted price in separate formula cells.

For each later triggering round:

- use the company's actual registered capital/shares immediately before that round;
- include a prior compensatory issuance in OS only if it was legally completed before the later round;
- do not increase later OS for a prior shareholder-transfer or cash-compensation remedy;
- use actual legal NS rather than NP divided by a displayed rounded issuance price.

## 7. Calculate entitlement

If the agreement provides:

```text
Adjusted protected amount = protected consideration / final adjusted price
```

calculate for each eligible protected new-subscription tranche:

```text
Original theoretical amount = protected consideration / original price
Adjusted theoretical amount = protected consideration / final adjusted price
Exact compensatory amount = adjusted theoretical amount - original theoretical amount
```

Also show the legally recorded pre-adjustment amount. If it differs from the theoretical amount because of historical rounding, do not silently replace one with the other; state which amount the agreement makes controlling.

Exclude secondary-acquired shares and their purchase consideration unless express protection is cited. If protection is expressly extended, calculate that tranche separately using the contractual price and entitlement rule rather than blending it into the new-subscription tranche.

## 8. Apply precision and rounding

Maintain three layers:

1. exact economic calculation;
2. legally registrable rounded amount;
3. displayed amount.

Unless the agreement states otherwise:

- keep intermediate prices and entitlements at full precision;
- round only the final registrable issuance or transfer amount;
- show results under per-tranche, per-investor, and aggregate rounding when they differ;
- identify the selected convention as an assumption if the documents are silent;
- show any residual and who bears it.

## 9. Model the elected remedy

### New issuance

Increase the investor and the company total. Recalculate every holder's ownership.

### Founder or shareholder transfer

Decrease the named transferor and increase the investor by the same amount. Do not change total company capital/shares. Verify that the actual transferor is permitted by the agreement or later written consent.

### Cash compensation

Do not change the cap table. Calculate the cash obligation under the contractual formula and track it separately.

Do not assume an employee platform may perform a founder obligation merely because it is founder-controlled.

## 10. Preserve transaction states

Keep separate schedules for:

1. immediately before the triggering financing;
2. after the financing but before anti-dilution;
3. after anti-dilution implementation;
4. after any subsequent transfer or restructuring;
5. final legal shareholder register.

Label each state with an as-of event or date. Do not use an intermediate schedule as the final cap table.

## 11. Required calculation table

Include:

```text
受偿投资人
受保护投资批次
取得方式（增资/老股受让）
是否有明确反稀释保护及来源
受保护投资价款
法律登记的原注册资本/股份
本轮调整前OCP
触发融资轮次
排除发行/同意/豁免状态
OS
OS政策及对应法律状态
NP
NS
排除的老股转让价款
排除的老股转让数量
隐含发行价格
本轮调整后价格
最终调整后理论注册资本/股份
精确补偿额
舍入后补偿额
补偿方式
转让人/义务人
协议及交易文件来源
状态/待核实事项
```

## 12. Mandatory checks

- Every potentially protected holding is classified as new subscription, secondary transfer, or other.
- Every eligible protected tranche is included once for each potentially triggering issuance.
- Exclusions, consents, and waivers are evidenced.
- The OS policy is explicit and sourced.
- Every triggering-round OS ties to the legal state immediately before that issuance.
- Protected tranches facing the same triggering issuance share one OS when the agreement defines OS as pre-issuance capital/shares.
- Comparable workbooks use the same OS policy or clearly explain the change.
- `NP` ties to the triggering financing documents.
- `NS` ties to the actual issuance schedule.
- Secondary-transfer consideration and quantity are excluded from NP and NS.
- Secondary-acquired shares are excluded from compensation unless express protection is cited.
- Implied issuance price ties to the stated price within disclosed rounding tolerance.
- Sequential OCP links to the prior full-precision adjusted price.
- Formula text, spreadsheet formula, and displayed result agree.
- Exact and rounded entitlements are both visible.
- The selected rounding level is stated.
- Transfer-out equals transfer-in for equity-transfer remedies.
- New-issuance remedies increase the company total correctly.
- Cash remedies do not change ownership.
- The named obligor or transferor matches the agreement or written election.
- Final ownership equals 100% and matches the final transaction state.

## 13. Conclusion format

Report separately:

1. **Trigger conclusion** — whether the right is triggered, subject to exclusions and waivers.
2. **Numerical conclusion** — correct inputs, adjusted prices, exact entitlement, rounding, and variance from the workbook.
3. **Implementation conclusion** — remedy, obligor, sequencing, and cap-table effect.
4. **Open items** — missing documents or terms that can change the result.

Use `正确`, `有条件正确`, `需要修正`, or `待核实`; do not collapse contractual uncertainty into a simple arithmetic pass/fail.
