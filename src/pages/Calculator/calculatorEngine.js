// ═══════════════════════════════════════════════
// calculatorEngine.js
// All cylinder + pricing calculations
// ═══════════════════════════════════════════════

export const CYLINDERS_DATA = [
  { teeth: 79,  paperSize: 420 },
  { teeth: 88,  paperSize: 405 },
  { teeth: 96,  paperSize: 395 },
  { teeth: 98,  paperSize: 387 },
  { teeth: 111, paperSize: 370 },
  { teeth: 117, paperSize: 360 },
  { teeth: 125, paperSize: 340 },
  { teeth: 130, paperSize: 310 },
  { teeth: 135, paperSize: 280 },
  { teeth: 140, paperSize: 250 },
  { teeth: 180, paperSize: 220 },
]

export const SUBSTRATES = [
  { id: 1,  name: 'CA Paper',             costPerSqm: 8  },
  { id: 2,  name: 'Mirror Coat Paper',    costPerSqm: 14 },
  { id: 3,  name: 'Metallise Paper',      costPerSqm: 21 },
  { id: 4,  name: 'Wet Strength Paper',   costPerSqm: 14 },
  { id: 5,  name: 'Metallise Wet Str.',   costPerSqm: 19 },
  { id: 6,  name: 'Metallise Sticker EW', costPerSqm: 41 },
  { id: 7,  name: 'CA Sticker EW',        costPerSqm: 27 },
  { id: 8,  name: 'IML OP TREOFAN',       costPerSqm: 15 },
  { id: 9,  name: 'IML OP TOPPAN',        costPerSqm: 12 },
  { id: 10, name: 'IML TP TOPPAN',        costPerSqm: 15 },
  { id: 11, name: 'PP White (SMI)',        costPerSqm: 35 },
  { id: 12, name: 'PP Clear',             costPerSqm: 35 },
  { id: 13, name: 'PP Silver (Avery)',     costPerSqm: 35 },
  { id: 14, name: 'Clear on Clear',       costPerSqm: 51 },
  { id: 15, name: 'Cold Foil',            costPerSqm: 19 },
]

// ── Core row calculation ──────────────────────────────────────
function calcRow(teeth, paperSize, widthMm, heightMm) {
  const circumference = teeth * 3.175
  const inputWidthRatio = circumference / widthMm
  const around = Math.round(inputWidthRatio)
  const labelWidth = circumference / around
  const paperPlus20 = paperSize + 20
  const inputHeightRatio = paperSize / heightMm
  const across = Math.max(1, Math.floor(inputHeightRatio))
  const labelHeight = paperSize / across + 20 / across

  return {
    teeth,
    paperSize,
    circumference,
    inputWidthRatio,
    around,
    labelWidth,
    paperPlus20,
    inputHeightRatio,
    across,
    labelHeight,
    totalLabels: around * across,
  }
}

// ── Find closest value in array ───────────────────────────────
function closestIndex(target, arr) {
  let bestIdx = 0
  let bestDiff = Infinity
  arr.forEach((v, i) => {
    const d = Math.abs(v - target)
    if (d < bestDiff) { bestDiff = d; bestIdx = i }
  })
  return bestIdx
}

// ── Cost calculations ─────────────────────────────────────────
function calcPricing(labelWidthMm, labelHeightMm, substrateCost, foilCost, yieldPct, exchangeRate, customCost) {
  const labelWcm = labelWidthMm / 10
  const labelHcm = labelHeightMm / 10

  // labels per sq meter
  const labelsSqm = (10000 / labelWcm) / labelHcm

  // yield adjusted (yield% = usable %, e.g. 85 means 85% of paper is used for labels)
  const adjLabels = labelsSqm * (yieldPct / 100)

  // total cost per sqm including foil and custom
  const totalCostPerSqm = substrateCost + foilCost + customCost

  // cost per label
  const costPerLabel = adjLabels > 0 ? totalCostPerSqm / adjLabels : 0

  // rate tiers (multipliers for profit margins)
  const rate15  = costPerLabel * 1500
  const rate175 = costPerLabel * 1750
  const rate2   = costPerLabel * 2000

  // using rate 1:2 as the selling price (most common)
  const priceINR1000 = rate2
  const priceINRper  = priceINR1000 / 1000
  const priceUSD1000 = exchangeRate > 0 ? priceINR1000 / exchangeRate : 0
  const priceUSDper  = priceUSD1000 / 1000

  return {
    labelWcm, labelHcm,
    labelsSqm, adjLabels,
    totalCostPerSqm,
    costPerLabel,
    rate15, rate175, rate2,
    priceINR1000, priceINRper,
    priceUSD1000, priceUSDper,
  }
}

// ── Labels for a given budget ─────────────────────────────────
export function labelsForBudget(budget, pricePerLabel) {
  if (!pricePerLabel || pricePerLabel === 0) return 0
  return Math.floor(budget / pricePerLabel)
}

export function costForQty(qty, pricePerLabel) {
  return qty * pricePerLabel
}

// ── Main calculate function ───────────────────────────────────
export function runCalculation({
  widthMm,
  heightMm,
  substrateCostPerSqm,
  foilCost,
  yieldPct,
  exchangeRate,
  customCost,
}) {
  // Calculate all rows
  const rows = CYLINDERS_DATA.map(({ teeth, paperSize }) =>
    calcRow(teeth, paperSize, widthMm, heightMm)
  )

  // Best size match — closest label width to requested
  const labelWidths = rows.map(r => r.labelWidth)
  const bestMatchIdx = closestIndex(widthMm, labelWidths)

  // Best yield — most labels per run
  let bestYieldIdx = 0
  rows.forEach((r, i) => {
    if (r.totalLabels > rows[bestYieldIdx].totalLabels) bestYieldIdx = i
  })

  const bestMatch = rows[bestMatchIdx]
  const bestYield = rows[bestYieldIdx]

  // Pricing for best match cylinder
  const matchPricing = calcPricing(
    bestMatch.labelWidth, bestMatch.labelHeight,
    substrateCostPerSqm, foilCost, yieldPct, exchangeRate, customCost
  )

  // Pricing for best yield cylinder
  const yieldPricing = calcPricing(
    bestYield.labelWidth, bestYield.labelHeight,
    substrateCostPerSqm, foilCost, yieldPct, exchangeRate, customCost
  )

  // Comparison: labels for ₹1000
  const matchLabels1000  = labelsForBudget(1000, matchPricing.priceINRper)
  const yieldLabels1000  = labelsForBudget(1000, yieldPricing.priceINRper)
  const diffLabels1000   = yieldLabels1000 - matchLabels1000
  const savingsPer1000   = matchPricing.priceINR1000 - yieldPricing.priceINR1000
  const recommended      = savingsPer1000 >= 0 ? 'yield' : 'match'

  return {
    rows,
    bestMatchIdx,
    bestYieldIdx,
    bestMatch,
    bestYield,
    matchPricing,
    yieldPricing,
    comparison: {
      matchLabels1000,
      yieldLabels1000,
      diffLabels1000,
      savingsPer1000,
      recommended,
    }
  }
}
