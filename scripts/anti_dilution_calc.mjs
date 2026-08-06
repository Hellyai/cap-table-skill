import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

function requireFinitePositive(value, label, allowZero = false) {
  if (!Number.isFinite(value) || (allowZero ? value < 0 : value <= 0)) {
    throw new Error(`${label} must be ${allowZero ? "non-negative" : "positive"}.`);
  }
}

function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function calculateAntiDilution(input) {
  const {
    formula = "broad-based-weighted-average",
    registrationDecimals = 4,
    osPolicy: requestedOsPolicy = "trigger-round",
    osPolicySource = null,
    rounds = [],
    tranches = [],
  } = input;

  const osPolicy = requestedOsPolicy === "round-default" ? "trigger-round" : requestedOsPolicy;
  const warnings = [];

  if (formula !== "broad-based-weighted-average") {
    throw new Error(`Unsupported formula: ${formula}`);
  }
  if (!Number.isInteger(registrationDecimals) || registrationDecimals < 0 || registrationDecimals > 12) {
    throw new Error("registrationDecimals must be an integer from 0 to 12.");
  }
  if (!rounds.length || !tranches.length) {
    throw new Error("At least one round and one protected tranche are required.");
  }
  if (!["trigger-round", "tranche-specific"].includes(osPolicy)) {
    throw new Error('osPolicy must be "trigger-round" or "tranche-specific".');
  }
  if (requestedOsPolicy === "round-default") {
    warnings.push('osPolicy "round-default" is a legacy alias; use "trigger-round".');
  }
  if (osPolicy === "tranche-specific") {
    if (typeof osPolicySource !== "string" || !osPolicySource.trim()) {
      throw new Error("osPolicySource is required when tranche-specific OS is used.");
    }
    warnings.push("Tranche-specific OS is exceptional; confirm the cited agreement expressly overrides triggering-issuance pre-issuance OS.");
  }

  const normalizedRounds = rounds.map((roundInput, index) => {
    const id = roundInput.id ?? `round-${index + 1}`;
    const os = Number(roundInput.os);
    const np = Number(roundInput.np);
    const ns = Number(roundInput.ns);
    const secondaryConsideration = roundInput.secondaryConsideration == null
      ? 0
      : Number(roundInput.secondaryConsideration);
    const secondaryAmount = roundInput.secondaryAmount == null
      ? 0
      : Number(roundInput.secondaryAmount);
    requireFinitePositive(os, `${id}.os`);
    requireFinitePositive(np, `${id}.np`);
    requireFinitePositive(ns, `${id}.ns`);
    requireFinitePositive(secondaryConsideration, `${id}.secondaryConsideration`, true);
    requireFinitePositive(secondaryAmount, `${id}.secondaryAmount`, true);
    if (secondaryConsideration > 0 || secondaryAmount > 0) {
      warnings.push(`${id} secondary-transfer consideration and amount are disclosed for audit only and are excluded from NP and NS.`);
    }
    return {
      id,
      os,
      np,
      ns,
      secondaryConsideration,
      secondaryAmount,
      excluded: Boolean(roundInput.excluded),
      waived: Boolean(roundInput.waived),
      actualPrice: np / ns,
      statedPrice: roundInput.statedPrice == null ? null : Number(roundInput.statedPrice),
    };
  });

  const results = tranches.map((tranche, index) => {
    const id = tranche.id ?? `tranche-${index + 1}`;
    const investor = tranche.investor ?? id;
    const originalPrice = Number(tranche.originalPrice);
    const consideration = Number(tranche.consideration);
    const acquisitionType = tranche.acquisitionType ?? "new-subscription";
    if (!["new-subscription", "secondary-transfer", "other"].includes(acquisitionType)) {
      throw new Error(`${id}.acquisitionType must be "new-subscription", "secondary-transfer", or "other".`);
    }
    const expresslyProtected = tranche.expresslyProtected == null
      ? acquisitionType !== "secondary-transfer"
      : Boolean(tranche.expresslyProtected);
    if (acquisitionType === "secondary-transfer" && expresslyProtected) {
      if (typeof tranche.protectionSource !== "string" || !tranche.protectionSource.trim()) {
        throw new Error(`${id}.protectionSource is required when secondary-transfer shares are expressly protected.`);
      }
    }
    const protectionEligible = acquisitionType !== "secondary-transfer" || expresslyProtected;
    requireFinitePositive(originalPrice, `${id}.originalPrice`);
    requireFinitePositive(consideration, `${id}.consideration`);
    const osByRound = tranche.osByRound ?? {};
    if (osPolicy === "tranche-specific") {
      for (const roundInput of normalizedRounds) {
        if (osByRound[roundInput.id] == null) {
          throw new Error(`${id}.osByRound.${roundInput.id} is required under tranche-specific osPolicy.`);
        }
        requireFinitePositive(Number(osByRound[roundInput.id]), `${id}.osByRound.${roundInput.id}`);
      }
    }

    let effectivePrice = originalPrice;
    const adjustments = normalizedRounds.map((roundInput) => {
      const priceBefore = effectivePrice;
      const trancheOs = osPolicy === "tranche-specific"
        ? Number(osByRound[roundInput.id])
        : roundInput.os;
      const triggered = protectionEligible
        && !roundInput.excluded
        && !roundInput.waived
        && roundInput.actualPrice < priceBefore;
      if (triggered) {
        effectivePrice = priceBefore
          * (trancheOs + roundInput.np / priceBefore)
          / (trancheOs + roundInput.ns);
      }
      return {
        roundId: roundInput.id,
        os: trancheOs,
        osSource: osPolicy === "tranche-specific" ? "tranche.osByRound" : "round.os",
        np: roundInput.np,
        ns: roundInput.ns,
        actualPrice: roundInput.actualPrice,
        statedPrice: roundInput.statedPrice,
        impliedVsStatedPriceDifference: roundInput.statedPrice == null
          ? null
          : roundInput.actualPrice - roundInput.statedPrice,
        excluded: roundInput.excluded,
        waived: roundInput.waived,
        triggered,
        priceBefore,
        priceAfter: effectivePrice,
      };
    });

    const originalTheoreticalAmount = consideration / originalPrice;
    const adjustedTheoreticalAmount = consideration / effectivePrice;
    const exactCompensatoryAmount = adjustedTheoreticalAmount - originalTheoreticalAmount;
    const roundedCompensatoryAmount = round(exactCompensatoryAmount, registrationDecimals);

    if (!protectionEligible) {
      warnings.push(`${id} is a secondary-transfer tranche without express protection and is excluded from compensation; its shares remain included in triggering-round OS.`);
    }

    return {
      id,
      investor,
      acquisitionType,
      expresslyProtected,
      protectionSource: tranche.protectionSource ?? null,
      protectionEligible,
      originalPrice,
      consideration,
      legalOriginalAmount: tranche.legalOriginalAmount == null ? null : Number(tranche.legalOriginalAmount),
      protectedRoundPostAmount: tranche.protectedRoundPostAmount == null
        ? null
        : Number(tranche.protectedRoundPostAmount),
      finalAdjustedPrice: effectivePrice,
      originalTheoreticalAmount,
      adjustedTheoreticalAmount,
      exactCompensatoryAmount,
      roundedCompensatoryAmount,
      adjustments,
    };
  });

  const byInvestor = {};
  for (const result of results) {
    const item = byInvestor[result.investor] ?? {
      investor: result.investor,
      exactCompensatoryAmount: 0,
      sumOfRoundedTranches: 0,
    };
    item.exactCompensatoryAmount += result.exactCompensatoryAmount;
    item.sumOfRoundedTranches += result.roundedCompensatoryAmount;
    byInvestor[result.investor] = item;
  }
  for (const item of Object.values(byInvestor)) {
    item.roundedAfterInvestorAggregation = round(item.exactCompensatoryAmount, registrationDecimals);
  }

  const exactTotal = results.reduce((sum, item) => sum + item.exactCompensatoryAmount, 0);
  const sumOfRoundedTranches = results.reduce((sum, item) => sum + item.roundedCompensatoryAmount, 0);
  const sumOfInvestorRoundedTotals = Object.values(byInvestor)
    .reduce((sum, item) => sum + item.roundedAfterInvestorAggregation, 0);

  return {
    formula,
    registrationDecimals,
    osPolicy,
    requestedOsPolicy,
    osPolicySource,
    warnings,
    rounds: normalizedRounds,
    tranches: results,
    byInvestor: Object.values(byInvestor),
    totals: {
      exact: exactTotal,
      roundedAfterAggregate: round(exactTotal, registrationDecimals),
      sumOfRoundedTranches,
      sumOfInvestorRoundedTotals,
      trancheVsAggregateResidual: sumOfRoundedTranches - round(exactTotal, registrationDecimals),
      investorVsAggregateResidual: sumOfInvestorRoundedTotals - round(exactTotal, registrationDecimals),
    },
  };
}

async function main() {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath) {
    throw new Error("Usage: node anti_dilution_calc.mjs <input.json> [output.json]");
  }
  const input = JSON.parse(await fs.readFile(path.resolve(inputPath), "utf8"));
  const result = calculateAntiDilution(input);
  const json = `${JSON.stringify(result, null, 2)}\n`;
  if (outputPath) {
    await fs.writeFile(path.resolve(outputPath), json, "utf8");
  } else {
    process.stdout.write(json);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  });
}
