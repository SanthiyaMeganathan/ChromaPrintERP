const PITCH = 3.175

export function calcAllCylinders(cylinders, labelWidth, labelHeight) {
  return cylinders.map(cyl => {
    const circumference = cyl.teeth * PITCH
    const inputWidthRatio = circumference / labelWidth
    const around = Math.round(inputWidthRatio)
    const labelWidthMM = around > 0 ? circumference / around : 0
    const inputHeightRatio = cyl.paper_size / labelHeight
    const across = Math.floor(inputHeightRatio)
    const labelHeightMM = across > 0 ? (cyl.paper_size / across) + (20 / across) : 0
    const paperPlus20 = cyl.paper_size + 20
    return {
      ...cyl,
      circumference, inputWidthRatio, around, labelWidthMM,
      paperPlus20, inputHeightRatio, across, labelHeightMM,
      labelsPerSheet: around * across,
    }
  })
}

export function findBestMatch(rows, targetWidth, targetHeight) {
  let bestIdx = 0, minDiff = Infinity
  rows.forEach((r, i) => {
    const diff = Math.abs(r.labelWidthMM - targetWidth) + Math.abs(r.labelHeightMM - targetHeight)
    if (diff < minDiff) { minDiff = diff; bestIdx = i }
  })
  return bestIdx
}

export function findBestYield(rows) {
  let bestIdx = 0, maxLabels = 0
  rows.forEach((r, i) => {
    if (r.labelsPerSheet > maxLabels) { maxLabels = r.labelsPerSheet; bestIdx = i }
  })
  return bestIdx
}

export function calcPricing(row, subCostPerSqm, yieldPct, foilCost, customCostPerLabel, exchangeRate, profitPct, totalQty) {
  const labelWcm = row.labelWidthMM / 10
  const labelHcm = row.labelHeightMM / 10
  if (labelWcm <= 0 || labelHcm <= 0) return null

  const labelsPerSqm = (10000 / labelWcm) / labelHcm
  const effectiveYield = yieldPct / 100
  const adjLabels = labelsPerSqm * effectiveYield

  const totalMaterialCostPerSqm = subCostPerSqm + foilCost
  const materialCostPerLabel = adjLabels > 0 ? totalMaterialCostPerSqm / adjLabels : 0
  const customPerLabel = Number(customCostPerLabel) || 0
  const baseCostPerLabel = materialCostPerLabel + customPerLabel

  const profitMultiplier = 1 + (Number(profitPct) || 0) / 100
  const sellingPricePerLabel = baseCostPerLabel * profitMultiplier
  const sellingPricePer1000 = sellingPricePerLabel * 1000
  const usdPerLabel = exchangeRate > 0 ? sellingPricePerLabel / exchangeRate : 0
  const usdPer1000 = usdPerLabel * 1000

  const totalQtyNum = Number(totalQty) || 0
  const totalCostINR = sellingPricePerLabel * totalQtyNum
  const totalCostUSD = usdPerLabel * totalQtyNum

  const sqmNeededTotal = totalQtyNum > 0 && adjLabels > 0 ? totalQtyNum / adjLabels : 0
  const sqmUsed = sqmNeededTotal * effectiveYield
  const sqmWaste = sqmNeededTotal - sqmUsed
  const subCostTotal = sqmNeededTotal * subCostPerSqm
  const subCostUsed = sqmUsed * subCostPerSqm
  const subCostWaste = sqmWaste * subCostPerSqm
  const customCostTotal = customPerLabel * totalQtyNum

  const rate15per1000 = materialCostPerLabel * 1500
  const rate175per1000 = materialCostPerLabel * 1750
  const rate2per1000 = materialCostPerLabel * 2000

  return {
    labelWcm, labelHcm, labelsPerSqm, adjLabels,
    materialCostPerLabel, customPerLabel, baseCostPerLabel,
    sellingPricePerLabel, sellingPricePer1000,
    usdPerLabel, usdPer1000,
    totalCostINR, totalCostUSD,
    sqmNeededTotal, sqmUsed, sqmWaste,
    subCostTotal, subCostUsed, subCostWaste, customCostTotal,
    rate15per1000, rate175per1000, rate2per1000,
    inrPerLabel: sellingPricePerLabel,
    inr1000: sellingPricePer1000,
    usd1000: usdPer1000,
  }
}