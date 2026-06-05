import React, { useState, useMemo, useCallback } from 'react'
import { runCalculation, SUBSTRATES, labelsForBudget, costForQty } from './calculatorEngine'
import './Calculator.css'

// ── Mock data (replace with API calls later) ──────────────────
const MOCK_CUSTOMERS = [
  { id: 1, name: 'Kingfisher Breweries', country: 'IN' },
  { id: 2, name: 'United Spirits Ltd', country: 'IN' },
  { id: 3, name: 'Heineken International', country: 'NL' },
  { id: 4, name: 'Diageo PLC', country: 'UK' },
  { id: 5, name: 'AB InBev', country: 'US' },
]

const MOCK_ORDERS = {
  1: [{ id: 'KF-2024-001', label: 'KF-2024-001' }, { id: 'KF-2024-002', label: 'KF-2024-002' }, { id: 'KF-2024-003', label: 'KF-2024-003' }],
  2: [{ id: 'USL-001', label: 'USL-001' }, { id: 'USL-002', label: 'USL-002' }],
  3: [{ id: 'HNK-001', label: 'HNK-001' }],
  4: [{ id: 'DGO-001', label: 'DGO-001' }, { id: 'DGO-002', label: 'DGO-002' }],
  5: [{ id: 'ABI-001', label: 'ABI-001' }],
}

// ── Helper formatters ─────────────────────────────────────────
const f2 = v => (isFinite(v) ? v.toFixed(2) : '—')
const f3 = v => (isFinite(v) ? v.toFixed(3) : '—')
const fINR = v => isFinite(v) ? `₹ ${v.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'
const fUSD = v => isFinite(v) ? `$ ${v.toFixed(3)}` : '—'
const fN = v => isFinite(v) ? Math.floor(v).toLocaleString('en-IN') : '—'

// ── Orientation preview SVG ───────────────────────────────────
function OrientationPreview({ around, across, labelW, labelH, title }) {
  const PAD = 16
  const GAP = 2
  const maxW = 220
  const maxH = 160
  const cellW = Math.min((maxW - PAD * 2 - GAP * (around - 1)) / around, 50)
  const cellH = Math.min((maxH - PAD * 2 - GAP * (across - 1)) / across, 60)
  const totalW = cellW * around + GAP * (around - 1) + PAD * 2
  const totalH = cellH * across + GAP * (across - 1) + PAD * 2

  return (
    <div className="orient-preview">
      <div className="orient-title">{title}</div>
      <svg width={totalW} height={totalH} className="orient-svg">
        {Array.from({ length: across }, (_, row) =>
          Array.from({ length: around }, (_, col) => (
            <rect
              key={`${row}-${col}`}
              x={PAD + col * (cellW + GAP)}
              y={PAD + row * (cellH + GAP)}
              width={cellW}
              height={cellH}
              rx="2"
              fill="rgba(26,188,171,0.15)"
              stroke="#1ABCAB"
              strokeWidth="1"
            />
          ))
        )}
      </svg>
      <div className="orient-stats">
        <span>{around} across × {across} down</span>
        <span className="orient-total">{around * across} labels / run</span>
      </div>
    </div>
  )
}

// ── Cylinder result card ──────────────────────────────────────
function CylinderCard({ label, row, pricing, isBest, comparison, budgetLabels, budgetCost }) {
  return (
    <div className={`cylinder-card ${isBest ? 'best' : ''}`}>
      <div className="cyl-header">
        <div className="cyl-badge-wrap">
          {isBest && <span className="best-badge">★ Best Fit</span>}
          <span className="cyl-label">{label}</span>
        </div>
        <div className="cyl-teeth">
          <span className="teeth-num">{row.teeth}</span>
          <span className="teeth-label">teeth</span>
        </div>
      </div>

      <div className="cyl-size">
        <div className="size-box">
          <span className="sz-val">{f2(row.labelWidth)}</span>
          <span className="sz-unit">mm W</span>
        </div>
        <span className="sz-x">×</span>
        <div className="size-box">
          <span className="sz-val">{f2(row.labelHeight)}</span>
          <span className="sz-unit">mm H</span>
        </div>
      </div>

      {/* Orientation preview */}
      <div className="orient-row">
        <OrientationPreview
          around={row.around}
          across={row.across}
          labelW={row.labelWidth}
          labelH={row.labelHeight}
          title="Label Layout"
        />
      </div>

      {/* Pricing grid */}
      <div className="cyl-pricing">
        <div className="price-row-item">
          <span>Labels / m²</span>
          <span className="pv">{f2(pricing.adjLabels)}</span>
        </div>
        <div className="price-row-item">
          <span>Cost / label</span>
          <span className="pv">{fINR(pricing.priceINRper)}</span>
        </div>
        <div className="price-row-item highlight-row">
          <span>Price / 1000 labels</span>
          <span className="pv teal">{fINR(pricing.priceINR1000)}</span>
        </div>
        <div className="price-row-item">
          <span>USD / 1000 labels</span>
          <span className="pv">{fUSD(pricing.priceUSD1000)}</span>
        </div>
      </div>

      {/* Budget results */}
      {budgetLabels !== null && (
        <div className="budget-result">
          <div className="br-row">
            <span>Labels for ₹{Number(budgetLabels.budget).toLocaleString('en-IN')}</span>
            <span className="pv teal">{fN(budgetLabels.labels)} labels</span>
          </div>
          <div className="br-row">
            <span>Cost for {Number(budgetCost.qty).toLocaleString('en-IN')} labels</span>
            <span className="pv teal">{fINR(budgetCost.cost)}</span>
          </div>
        </div>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// MAIN CALCULATOR COMPONENT
// ══════════════════════════════════════════════════════════════
export default function Calculator() {
  // ── Form state ──────────────────────────────────────────────
  const [customerId, setCustomerId] = useState('')
  const [orderId, setOrderId] = useState('')
  const [widthMm, setWidthMm] = useState(64.5)
  const [heightMm, setHeightMm] = useState(136)
  const [substrateId, setSubstrateId] = useState(1)
  const [substrateCustom, setSubstrateCustom] = useState(false)
  const [substrateCost, setSubstrateCost] = useState(8)
  const [foilCost, setFoilCost] = useState(0)
  const [yieldPct, setYieldPct] = useState(85)
  const [exchangeRate, setExchangeRate] = useState(85)
  const [customCost, setCustomCost] = useState(0)
  const [showCustomCost, setShowCustomCost] = useState(false)
  const [calculated, setCalculated] = useState(false)

  // ── Budget inputs ────────────────────────────────────────────
  const [budgetAmount, setBudgetAmount] = useState(1000)
  const [budgetQty, setBudgetQty] = useState(1000)

  // ── UI state ─────────────────────────────────────────────────
  const [showTable, setShowTable] = useState(false)
  const [newOrderMode, setNewOrderMode] = useState(false)
  const [newOrderName, setNewOrderName] = useState('')

  const orders = MOCK_ORDERS[customerId] || []

  // ── Handle substrate select ──────────────────────────────────
  const handleSubstrateChange = (e) => {
    const val = e.target.value
    if (val === 'custom') {
      setSubstrateCustom(true)
      setSubstrateId('custom')
    } else {
      setSubstrateCustom(false)
      const found = SUBSTRATES.find(s => s.id === parseInt(val))
      if (found) {
        setSubstrateId(found.id)
        setSubstrateCost(found.costPerSqm)
      }
    }
  }

  // ── Create new order ─────────────────────────────────────────
  const handleNewOrder = () => {
    if (!newOrderName.trim()) return
    setOrderId(newOrderName.trim())
    setNewOrderMode(false)
    setNewOrderName('')
  }

  // ── Run calculation ──────────────────────────────────────────
  const result = useMemo(() => {
    if (!widthMm || !heightMm || widthMm <= 0 || heightMm <= 0) return null
    return runCalculation({
      widthMm: parseFloat(widthMm),
      heightMm: parseFloat(heightMm),
      substrateCostPerSqm: parseFloat(substrateCost) || 0,
      foilCost: parseFloat(foilCost) || 0,
      yieldPct: parseFloat(yieldPct) || 85,
      exchangeRate: parseFloat(exchangeRate) || 85,
      customCost: parseFloat(customCost) || 0,
    })
  }, [widthMm, heightMm, substrateCost, foilCost, yieldPct, exchangeRate, customCost])

  const budgetResults = useMemo(() => {
    if (!result) return null
    const { matchPricing, yieldPricing } = result
    return {
      match: {
        budgetLabels: { budget: budgetAmount, labels: labelsForBudget(parseFloat(budgetAmount), matchPricing.priceINRper) },
        budgetCost:   { qty: budgetQty, cost: costForQty(parseFloat(budgetQty), matchPricing.priceINRper) },
      },
      yield: {
        budgetLabels: { budget: budgetAmount, labels: labelsForBudget(parseFloat(budgetAmount), yieldPricing.priceINRper) },
        budgetCost:   { qty: budgetQty, cost: costForQty(parseFloat(budgetQty), yieldPricing.priceINRper) },
      },
    }
  }, [result, budgetAmount, budgetQty])

  const handleCalculate = () => setCalculated(true)

  const isReady = widthMm > 0 && heightMm > 0

  return (
    <div className="calc-page">

      {/* ── Step 1: Order Info ── */}
      <section className="calc-section">
        <div className="section-header">
          <div className="step-badge">1</div>
          <div>
            <h2 className="section-title">Order Information</h2>
            <p className="section-desc">Select customer and order ID</p>
          </div>
        </div>

        <div className="fields-grid two-col">
          {/* Customer */}
          <div className="field-group">
            <label className="field-label">
              Who is your client?
              <span className="label-req">*</span>
            </label>
            <div className="select-wrap">
              <select
                className="field-select"
                value={customerId}
                onChange={e => { setCustomerId(e.target.value); setOrderId('') }}
              >
                <option value="">— Select customer —</option>
                {MOCK_CUSTOMERS.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.country})</option>
                ))}
              </select>
              <span className="select-arrow">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </span>
            </div>
            <span className="field-hint">→ Fetched from /api/customers</span>
          </div>

          {/* Order ID */}
          <div className="field-group">
            <label className="field-label">
              Order ID
              <span className="label-req">*</span>
            </label>
            {!newOrderMode ? (
              <div className="order-input-row">
                <div className="select-wrap flex1">
                  <select
                    className="field-select"
                    value={orderId}
                    onChange={e => setOrderId(e.target.value)}
                    disabled={!customerId}
                  >
                    <option value="">— Select order —</option>
                    {orders.map(o => (
                      <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                  </select>
                  <span className="select-arrow">
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                  </span>
                </div>
                <button
                  className="btn-new-order"
                  onClick={() => setNewOrderMode(true)}
                  disabled={!customerId}
                  title="Create new order"
                >
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
                  New
                </button>
              </div>
            ) : (
              <div className="order-input-row">
                <input
                  className="field-input flex1"
                  placeholder="Enter new order ID..."
                  value={newOrderName}
                  onChange={e => setNewOrderName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleNewOrder()}
                  autoFocus
                />
                <button className="btn-confirm" onClick={handleNewOrder}>Create</button>
                <button className="btn-cancel" onClick={() => setNewOrderMode(false)}>✕</button>
              </div>
            )}
            <span className="field-hint">→ Fetched from /api/orders?customer_id=x</span>
          </div>
        </div>
      </section>

      {/* ── Step 2: Label Dimensions ── */}
      <section className="calc-section">
        <div className="section-header">
          <div className="step-badge">2</div>
          <div>
            <h2 className="section-title">Label Dimensions</h2>
            <p className="section-desc">Enter the label size the customer has requested</p>
          </div>
        </div>

        <div className="fields-grid four-col">
          <div className="field-group">
            <label className="field-label">Width <span className="unit-tag">mm</span></label>
            <input
              type="number"
              className="field-input"
              value={widthMm}
              onChange={e => setWidthMm(parseFloat(e.target.value) || 0)}
              step="0.5"
              min="1"
            />
          </div>
          <div className="field-group">
            <label className="field-label">Height <span className="unit-tag">mm</span></label>
            <input
              type="number"
              className="field-input"
              value={heightMm}
              onChange={e => setHeightMm(parseFloat(e.target.value) || 0)}
              step="0.5"
              min="1"
            />
          </div>
          <div className="field-group">
            <label className="field-label">
              Yield %
              <span className="info-tip" title="Yield % = usable paper. E.g. 85 means 85% of the substrate area produces labels; 15% is waste/trim.">ⓘ</span>
            </label>
            <input
              type="number"
              className="field-input"
              value={yieldPct}
              onChange={e => setYieldPct(parseFloat(e.target.value) || 85)}
              step="1"
              min="1"
              max="100"
            />
          </div>
          <div className="field-group">
            <label className="field-label">Exchange Rate <span className="unit-tag">₹/$</span></label>
            <input
              type="number"
              className="field-input"
              value={exchangeRate}
              onChange={e => setExchangeRate(parseFloat(e.target.value) || 85)}
              step="0.5"
              min="1"
            />
          </div>
        </div>
      </section>

      {/* ── Step 3: Substrate & Add-ons ── */}
      <section className="calc-section">
        <div className="section-header">
          <div className="step-badge">3</div>
          <div>
            <h2 className="section-title">Substrate & Add-ons</h2>
            <p className="section-desc">Material selection — fetched from Product Master</p>
          </div>
        </div>

        <div className="fields-grid three-col">
          {/* Substrate select */}
          <div className="field-group span2">
            <label className="field-label">Substrate <span className="label-req">*</span></label>
            <div className="select-wrap">
              <select className="field-select" onChange={handleSubstrateChange} value={substrateCustom ? 'custom' : substrateId}>
                <option value="custom">— Custom / Enter manually —</option>
                {SUBSTRATES.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — ₹{s.costPerSqm}/m²
                  </option>
                ))}
              </select>
              <span className="select-arrow">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </span>
            </div>
            <span className="field-hint">→ Fetched from /api/substrates</span>
          </div>

          <div className="field-group">
            <label className="field-label">Cost / m² <span className="unit-tag">₹</span></label>
            <input
              type="number"
              className={`field-input ${!substrateCustom ? 'readonly' : ''}`}
              value={substrateCost}
              onChange={e => setSubstrateCost(parseFloat(e.target.value) || 0)}
              step="0.5"
              min="0"
              readOnly={!substrateCustom}
            />
          </div>

          {/* Foil */}
          <div className="field-group">
            <label className="field-label">
              Foil Cost / m² <span className="unit-tag">₹</span>
              <span className="optional-tag">optional</span>
            </label>
            <input
              type="number"
              className="field-input"
              value={foilCost}
              onChange={e => setFoilCost(parseFloat(e.target.value) || 0)}
              step="0.5"
              min="0"
            />
            <span className="field-hint">→ From /api/addons (foil type)</span>
          </div>

          {/* Custom cost toggle */}
          <div className="field-group span2">
            <button
              className={`toggle-custom-cost ${showCustomCost ? 'open' : ''}`}
              onClick={() => setShowCustomCost(p => !p)}
            >
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24">
                <path d={showCustomCost ? "M5 12h14" : "M12 5v14M5 12h14"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
              {showCustomCost ? 'Hide' : 'Add'} Custom Cost (electricity, rent, labour…)
            </button>
          </div>

          {showCustomCost && (
            <div className="field-group">
              <label className="field-label">Custom Cost / m² <span className="unit-tag">₹</span></label>
              <input
                type="number"
                className="field-input"
                value={customCost}
                onChange={e => setCustomCost(parseFloat(e.target.value) || 0)}
                step="0.5"
                min="0"
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Calculate button ── */}
      <div className="calc-action-row">
        <button
          className={`btn-calculate ${!isReady ? 'disabled' : ''}`}
          onClick={handleCalculate}
          disabled={!isReady}
        >
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
            <path d="M9 7H6a2 2 0 00-2 2v9a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-3M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M9 7h6M9 12h6M9 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Calculate Best Cylinder
        </button>
        <button
          className="btn-show-table"
          onClick={() => setShowTable(p => !p)}
        >
          {showTable ? 'Hide' : 'Show'} Full Cylinder Table
        </button>
      </div>

      {/* ── Full cylinder table (collapsible) ── */}
      {showTable && result && (
        <section className="calc-section table-section">
          <div className="section-header">
            <h2 className="section-title">All Cylinders</h2>
          </div>
          <div className="table-wrap">
            <table className="cyl-table">
              <thead>
                <tr>
                  <th>Teeth</th>
                  <th>Circumf.</th>
                  <th>Width Ratio</th>
                  <th>Around</th>
                  <th>Label W (mm)</th>
                  <th>Paper Size</th>
                  <th>H Ratio</th>
                  <th>Across</th>
                  <th>Label H (mm)</th>
                  <th>Labels/Run</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((r, i) => (
                  <tr
                    key={r.teeth}
                    className={`
                      ${i === result.bestMatchIdx ? 'row-match' : ''}
                      ${i === result.bestYieldIdx ? 'row-yield' : ''}
                    `}
                  >
                    <td className="td-teeth">{r.teeth}</td>
                    <td>{f2(r.circumference)}</td>
                    <td>{f2(r.inputWidthRatio)}</td>
                    <td>{r.around}</td>
                    <td className="td-bold">{f2(r.labelWidth)}</td>
                    <td>{r.paperSize}</td>
                    <td>{f2(r.inputHeightRatio)}</td>
                    <td>{r.across}</td>
                    <td className="td-bold">{f2(r.labelHeight)}</td>
                    <td className="td-total">{r.totalLabels}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-legend">
            <span className="leg-match">■ Best size match</span>
            <span className="leg-yield">■ Best yield (most labels)</span>
          </div>
        </section>
      )}

      {/* ── Results ── */}
      {calculated && result && (
        <>
          {/* Comparison header */}
          <section className="calc-section result-section">
            <div className="section-header">
              <div className="step-badge result-step">✓</div>
              <div>
                <h2 className="section-title">Results — Best Cylinders</h2>
                <p className="section-desc">
                  Requested: <strong>{widthMm} × {heightMm} mm</strong>
                </p>
              </div>
            </div>

            <div className="cylinders-compare">
              <CylinderCard
                label="Cylinder 1 — Best Size Match"
                row={result.bestMatch}
                pricing={result.matchPricing}
                isBest={false}
                budgetLabels={budgetResults?.match.budgetLabels}
                budgetCost={budgetResults?.match.budgetCost}
              />
              <div className="vs-divider">
                <span>VS</span>
              </div>
              <CylinderCard
                label="Cylinder 2 — Best Yield"
                row={result.bestYield}
                pricing={result.yieldPricing}
                isBest={true}
                budgetLabels={budgetResults?.yield.budgetLabels}
                budgetCost={budgetResults?.yield.budgetCost}
              />
            </div>
          </section>

          {/* Comparison summary */}
          <section className="calc-section comparison-section">
            <div className="section-header">
              <h2 className="section-title">Comparison Summary</h2>
            </div>
            <div className="comparison-grid">
              <div className="comp-item">
                <span className="comp-label">Labels for ₹1,000 — Cyl 1</span>
                <span className="comp-val">{fN(result.comparison.matchLabels1000)}</span>
              </div>
              <div className="comp-item">
                <span className="comp-label">Labels for ₹1,000 — Cyl 2</span>
                <span className="comp-val teal">{fN(result.comparison.yieldLabels1000)}</span>
              </div>
              <div className="comp-item">
                <span className="comp-label">Extra labels (Cyl 2 vs Cyl 1)</span>
                <span className={`comp-val ${result.comparison.diffLabels1000 >= 0 ? 'green' : 'red'}`}>
                  {result.comparison.diffLabels1000 >= 0 ? '+' : ''}{fN(result.comparison.diffLabels1000)}
                </span>
              </div>
              <div className="comp-item highlight-comp">
                <span className="comp-label">Savings per 1000 labels</span>
                <span className={`comp-val ${result.comparison.savingsPer1000 >= 0 ? 'green' : 'red'}`}>
                  {fINR(Math.abs(result.comparison.savingsPer1000))}
                  {result.comparison.savingsPer1000 >= 0 ? ' cheaper (Cyl 2)' : ' cheaper (Cyl 1)'}
                </span>
              </div>
              <div className="comp-item recommended">
                <span className="comp-label">Recommended</span>
                <span className="comp-val rec-badge">
                  {result.comparison.recommended === 'yield' ? '★ Cylinder 2 (Best Yield)' : '★ Cylinder 1 (Best Match)'}
                </span>
              </div>
            </div>
          </section>

          {/* Budget calculator */}
          <section className="calc-section budget-section">
            <div className="section-header">
              <h2 className="section-title">Budget Calculator</h2>
              <p className="section-desc">Calculate labels for a budget, or cost for a quantity</p>
            </div>
            <div className="fields-grid two-col">
              <div className="field-group">
                <label className="field-label">Budget Amount <span className="unit-tag">₹</span></label>
                <input
                  type="number"
                  className="field-input"
                  value={budgetAmount}
                  onChange={e => setBudgetAmount(parseFloat(e.target.value) || 0)}
                  step="100"
                  min="0"
                />
                <span className="field-hint">→ How many labels can I get for this budget?</span>
              </div>
              <div className="field-group">
                <label className="field-label">Quantity (labels)</label>
                <input
                  type="number"
                  className="field-input"
                  value={budgetQty}
                  onChange={e => setBudgetQty(parseFloat(e.target.value) || 0)}
                  step="100"
                  min="0"
                />
                <span className="field-hint">→ How much will this many labels cost?</span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
