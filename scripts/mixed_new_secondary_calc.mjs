#!/usr/bin/env node

import fs from 'node:fs';

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function num(value, name, { positive = false, nonnegative = false } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n)) fail(`Invalid numeric input: ${name}`);
  if (positive && n <= 0) fail(`${name} must be positive`);
  if (nonnegative && n < 0) fail(`${name} must be nonnegative`);
  return n;
}

function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function sum(items, field) {
  return items.reduce((total, item) => total + Number(item[field] ?? 0), 0);
}

function check(name, actual, expected, tolerance) {
  const difference = actual - expected;
  return {
    name,
    actual,
    expected,
    difference,
    tolerance,
    status: Math.abs(difference) <= tolerance + 1e-12 ? 'PASS' : 'FAIL',
  };
}

const inputPath = process.argv[2];
if (!inputPath) fail('Usage: node mixed_new_secondary_calc.mjs input.json');

let input;
try {
  input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
} catch (error) {
  fail(`Unable to read input JSON: ${error.message}`);
}

const S = num(input.preTransactionAmount, 'preTransactionAmount', { positive: true });
const Vb = num(input.blendedValuation, 'blendedValuation', { positive: true });
const displayPn = num(input.newPrice, 'newPrice', { positive: true });
const displayPo = num(input.secondaryPrice, 'secondaryPrice', { positive: true });
const priceBasis = input.priceBasis ?? 'price';
let calculationPn = displayPn;
let calculationPo = displayPo;
if (priceBasis === 'valuation') {
  calculationPn = num(input.newMoneyValuation, 'newMoneyValuation', { positive: true }) / S;
  calculationPo = num(input.secondaryValuation, 'secondaryValuation', { positive: true }) / S;
} else if (priceBasis !== 'price') {
  fail('priceBasis must be either "price" or "valuation"');
}
if (Math.abs(calculationPn - calculationPo) <= Number.EPSILON) fail('calculation new and secondary prices must differ');

const registrationDecimals = Number.isInteger(input.registrationDecimals) ? input.registrationDecimals : 4;
const moneyDecimals = Number.isInteger(input.moneyDecimals) ? input.moneyDecimals : 2;
const cashResidualLeg = input.cashResidualLeg ?? 'secondary';
if (!['newMoney', 'secondary'].includes(cashResidualLeg)) fail('cashResidualLeg must be either "newMoney" or "secondary"');
const amountTolerance = input.amountTolerance == null ? 10 ** (-registrationDecimals) : num(input.amountTolerance, 'amountTolerance', { nonnegative: true });
const moneyTolerance = input.moneyTolerance == null ? 10 ** (-moneyDecimals) : num(input.moneyTolerance, 'moneyTolerance', { nonnegative: true });

const groups = Array.isArray(input.investorGroups) ? input.investorGroups : [];
if (!groups.length) fail('investorGroups must contain at least one group');

function calculateUnit(id, investment) {
  const I = num(investment, `${id}.investment`, { nonnegative: true });
  const exactTotal = I * S / Vb;
  const exactSecondary = (calculationPn * exactTotal - I) / (calculationPn - calculationPo);
  const exactNew = exactTotal - exactSecondary;
  const exactNewCash = exactNew * calculationPn;
  const exactSecondaryCash = I - exactNewCash;

  const values = [exactTotal, exactSecondary, exactNew, exactNewCash, exactSecondaryCash];
  if (values.some((value) => value < -Math.max(amountTolerance, moneyTolerance))) {
    fail(`${id} produces a negative transaction leg; verify valuation and prices`);
  }
  if (exactSecondary > exactTotal + amountTolerance) fail(`${id} secondary amount exceeds total acquired amount`);

  const totalAcquired = round(exactTotal, registrationDecimals);
  const secondaryAmount = round(exactSecondary, registrationDecimals);
  const newAmount = round(totalAcquired - secondaryAmount, registrationDecimals);
  let newMoneyConsideration;
  let secondaryConsideration;
  if (cashResidualLeg === 'newMoney') {
    secondaryConsideration = round(secondaryAmount * displayPo, moneyDecimals);
    newMoneyConsideration = round(I - secondaryConsideration, moneyDecimals);
  } else {
    newMoneyConsideration = round(newAmount * displayPn, moneyDecimals);
    secondaryConsideration = round(I - newMoneyConsideration, moneyDecimals);
  }
  const capitalReserve = round(newMoneyConsideration - newAmount, moneyDecimals);

  return {
    id,
    investment: I,
    exact: {
      totalAcquired: exactTotal,
      secondaryAmount: exactSecondary,
      newAmount: exactNew,
      newMoneyConsideration: exactNewCash,
      secondaryConsideration: exactSecondaryCash,
    },
    legal: {
      totalAcquired,
      secondaryAmount,
      newAmount,
      newMoneyConsideration,
      secondaryConsideration,
      capitalReserve,
    },
    residuals: {
      totalAcquired: totalAcquired - exactTotal,
      secondaryAmount: secondaryAmount - exactSecondary,
      newAmount: newAmount - exactNew,
      newMoneyConsideration: newMoneyConsideration - exactNewCash,
      secondaryConsideration: secondaryConsideration - exactSecondaryCash,
    },
  };
}

const holderResults = [];
const groupResults = [];

for (const group of groups) {
  if (!group.id) fail('Each investor group requires id');
  const groupInvestment = num(group.totalInvestment, `${group.id}.totalInvestment`, { nonnegative: true });
  const expected = calculateUnit(group.id, groupInvestment);
  const holders = Array.isArray(group.holders) && group.holders.length
    ? group.holders
    : [{ id: group.id, investmentAmount: groupInvestment }];
  const results = holders.map((holder) => {
    if (!holder.id) fail(`${group.id} contains a holder without id`);
    return calculateUnit(holder.id, holder.investmentAmount);
  });
  holderResults.push(...results.map((result) => ({ ...result, groupId: group.id })));

  const legal = {
    totalAcquired: round(sum(results.map((r) => r.legal), 'totalAcquired'), registrationDecimals),
    secondaryAmount: round(sum(results.map((r) => r.legal), 'secondaryAmount'), registrationDecimals),
    newAmount: round(sum(results.map((r) => r.legal), 'newAmount'), registrationDecimals),
    newMoneyConsideration: round(sum(results.map((r) => r.legal), 'newMoneyConsideration'), moneyDecimals),
    secondaryConsideration: round(sum(results.map((r) => r.legal), 'secondaryConsideration'), moneyDecimals),
    capitalReserve: round(sum(results.map((r) => r.legal), 'capitalReserve'), moneyDecimals),
  };
  const holderInvestment = sum(results, 'investment');
  groupResults.push({
    id: group.id,
    totalInvestment: groupInvestment,
    expected: expected.legal,
    legalHolderSums: legal,
    checks: [
      check('holder investment sum', holderInvestment, groupInvestment, moneyTolerance),
      check('holder total acquired sum', legal.totalAcquired, expected.legal.totalAcquired, amountTolerance),
      check('holder secondary amount sum', legal.secondaryAmount, expected.legal.secondaryAmount, amountTolerance),
      check('holder new amount sum', legal.newAmount, expected.legal.newAmount, amountTolerance),
      check('holder new-money sum', legal.newMoneyConsideration, expected.legal.newMoneyConsideration, moneyTolerance),
      check('holder secondary cash sum', legal.secondaryConsideration, expected.legal.secondaryConsideration, moneyTolerance),
    ],
  });
}

const holderById = new Map(holderResults.map((holder) => [holder.id, holder]));
const sellers = Array.isArray(input.sellers) ? input.sellers : [];
const transfers = Array.isArray(input.transfers) ? input.transfers : [];
const transferChecks = [];
const sellerResults = [];

for (const holder of holderResults) {
  const rows = transfers.filter((transfer) => transfer.buyerHolderId === holder.id);
  const amount = sum(rows, 'secondaryAmount');
  const consideration = sum(rows, 'consideration');
  transferChecks.push(check(`buyer ${holder.id} secondary amount`, amount, holder.legal.secondaryAmount, amountTolerance));
  transferChecks.push(check(`buyer ${holder.id} secondary consideration`, consideration, holder.legal.secondaryConsideration, moneyTolerance));
}

for (const seller of sellers) {
  if (!seller.id) fail('Each seller requires id');
  const preAmount = num(seller.preAmount, `${seller.id}.preAmount`, { nonnegative: true });
  const rows = transfers.filter((transfer) => transfer.sellerId === seller.id);
  const transferOut = round(sum(rows, 'secondaryAmount'), registrationDecimals);
  const consideration = round(sum(rows, 'consideration'), moneyDecimals);
  const endingAmount = round(preAmount - transferOut, registrationDecimals);
  const valid = endingAmount >= -amountTolerance;
  sellerResults.push({ id: seller.id, preAmount, transferOut, consideration, endingAmount, status: valid ? 'PASS' : 'FAIL' });
  if (!valid) transferChecks.push(check(`seller ${seller.id} nonnegative ending amount`, endingAmount, 0, amountTolerance));
}

for (const transfer of transfers) {
  if (!holderById.has(transfer.buyerHolderId)) fail(`Unknown buyerHolderId: ${transfer.buyerHolderId}`);
  if (!sellers.some((seller) => seller.id === transfer.sellerId)) fail(`Unknown sellerId: ${transfer.sellerId}`);
  num(transfer.secondaryAmount, 'transfer.secondaryAmount', { nonnegative: true });
  num(transfer.consideration, 'transfer.consideration', { nonnegative: true });
}

const totals = {
  investment: round(sum(holderResults, 'investment'), moneyDecimals),
  totalAcquired: round(sum(holderResults.map((r) => r.legal), 'totalAcquired'), registrationDecimals),
  secondaryAmount: round(sum(holderResults.map((r) => r.legal), 'secondaryAmount'), registrationDecimals),
  newAmount: round(sum(holderResults.map((r) => r.legal), 'newAmount'), registrationDecimals),
  newMoneyConsideration: round(sum(holderResults.map((r) => r.legal), 'newMoneyConsideration'), moneyDecimals),
  secondaryConsideration: round(sum(holderResults.map((r) => r.legal), 'secondaryConsideration'), moneyDecimals),
  capitalReserve: round(sum(holderResults.map((r) => r.legal), 'capitalReserve'), moneyDecimals),
};
totals.postTransactionAmount = round(S + totals.newAmount, registrationDecimals);

transferChecks.push(check('aggregate transfer amount', sum(transfers, 'secondaryAmount'), totals.secondaryAmount, amountTolerance));
transferChecks.push(check('aggregate secondary consideration', sum(transfers, 'consideration'), totals.secondaryConsideration, moneyTolerance));

const priceReconciliation = {
  priceBasis,
  calculationNewPrice: calculationPn,
  calculationSecondaryPrice: calculationPo,
  displayedNewPrice: displayPn,
  displayedSecondaryPrice: displayPo,
  cashResidualLeg,
  displayedNewPriceImpliedValuation: displayPn * S,
  displayedSecondaryPriceImpliedValuation: displayPo * S,
};
if (input.newMoneyValuation != null) {
  priceReconciliation.newMoneyValuationCheck = check('displayed new price implied valuation', displayPn * S, num(input.newMoneyValuation, 'newMoneyValuation'), moneyTolerance);
}
if (input.secondaryValuation != null) {
  priceReconciliation.secondaryValuationCheck = check('displayed secondary price implied valuation', displayPo * S, num(input.secondaryValuation, 'secondaryValuation'), moneyTolerance);
}

const allChecks = [
  ...groupResults.flatMap((group) => group.checks),
  ...transferChecks,
];
const status = allChecks.every((item) => item.status === 'PASS') && sellerResults.every((item) => item.status === 'PASS') ? 'PASS' : 'FAIL';

process.stdout.write(`${JSON.stringify({
  status,
  basis: {
    preTransactionAmount: S,
    blendedValuation: Vb,
    priceBasis,
    calculationNewPrice: calculationPn,
    calculationSecondaryPrice: calculationPo,
    displayedNewPrice: displayPn,
    displayedSecondaryPrice: displayPo,
    cashResidualLeg,
    registrationDecimals,
    moneyDecimals,
  },
  groups: groupResults,
  holders: holderResults,
  sellers: sellerResults,
  totals,
  priceReconciliation,
  transferChecks,
}, null, 2)}\n`);
