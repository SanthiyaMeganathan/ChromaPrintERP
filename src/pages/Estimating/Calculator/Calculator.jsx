import { useState } from 'react'
import { MOCK_CUSTOMERS, MOCK_ORDERS, MOCK_SUBSTRATES, MOCK_CYLINDERS, MOCK_ADDONS } from '../../../services/mockData'
import { calcAllCylinders, findBestMatch, findBestYield, calcPricing } from '../../../services/calcEngine'
import './Calculator.css'

const fmt2 = v => Number(v).toFixed(2)
const fmtINR = v => '₹ ' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtUSD = v => '$ ' + Number(v).toFixed(4)

function LabelSheetVisual({ around, across, label, color }) {
  const maxCols = Math.min(around, 12)
  const maxRows = Math.min(across, 8)
  const cellW = Math.min(Math.floor(260 / (maxCols + 0.5)), 38)
  const cellH = Math.min(Math.floor(160 / (maxRows + 0.5)), 38)
  return (
    <div className="sheet-visual">
      <div className="sheet-title">{label}</div>
      <div className="sheet-grid-wrap">
        <div className="sheet-paper">
          {Array.from({ length: maxRows }).map((_, r) => (
            <div key={r} className="sheet-row">
              {Array.from({ length: maxCols }).map((_, c) => (
                <div key={c} className="sheet-label" style={{
                  width: cellW, height: cellH,
                  background: color === 'teal' ? 'rgba(26,188,171,0.18)' : 'rgba(245,158,11,0.18)',
                  border: `1.5px solid ${color === 'teal' ? '#1ABCAB' : '#f59e0b'}`,
                }} />
              ))}
            </div>
          ))}
          {(around > maxCols || across > maxRows) && (
            <div className="sheet-more">{around} × {across} = {around * across} labels/sheet</div>
          )}
        </div>
      </div>
      <div className="sheet-counts">
        <span>{around} across</span>
        <span>×</span>
        <span>{across} down</span>
        <span>=</span>
        <span className="sheet-total" style={{ color: color === 'teal' ? 'var(--teal)' : '#d97706' }}>
          {around * across} labels/sheet
        </span>
      </div>
    </div>
  )
}

function ResultCard({ row, pricing, label, color, totalQty }) {
  if (!row || !pricing) return null
  return (
    <div className={`result-card result-card--${color}`}>
      <div className="result-card-head">
        <span className={`result-badge ${color === 'teal' ? 'match-badge' : 'yield-badge'}`}>{label}</span>
        <span className="result-teeth">{row.teeth} Teeth</span>
      </div>
      <div className="result-dim">{fmt2(row.labelWidthMM)} × {fmt2(row.labelHeightMM)} mm</div>

      <LabelSheetVisual around={row.around} across={row.across} label="Labels per sheet" color={color} />

      <div className="cost-breakdown">
        <div className="cb-title">
          Cost Breakdown {Number(totalQty) > 0 ? `for ${Number(totalQty).toLocaleString('en-IN')} labels` : ''}
        </div>

        <div className="cb-row"><span>Substrate needed</span><strong>{fmt2(pricing.sqmNeededTotal)} m²</strong></div>
        <div className="cb-row cb-sub"><span>└ Used ({fmt2(pricing.sqmUsed)} m²)</span><strong>{fmtINR(pricing.subCostUsed)}</strong></div>
        <div className="cb-row cb-sub cb-waste"><span>└ Waste ({fmt2(pricing.sqmWaste)} m²)</span><strong>{fmtINR(pricing.subCostWaste)}</strong></div>
        <div className="cb-row"><span>Total substrate cost</span><strong>{fmtINR(pricing.subCostTotal)}</strong></div>
        <div className="cb-row"><span>Custom cost (for qty)</span><strong>{pricing.customCostTotal > 0 ? fmtINR(pricing.customCostTotal) : '₹ 0.00'}</strong></div>

        <div className="cb-divider" />

        <div className="cb-row cb-rate"><span>Rate 1:1.5 / 1000</span><strong>{fmtINR(pricing.rate15per1000)}</strong></div>
        <div className="cb-row cb-rate"><span>Rate 1:1.75 / 1000</span><strong>{fmtINR(pricing.rate175per1000)}</strong></div>
        <div className="cb-row cb-rate"><span>Rate 1:2 / 1000</span><strong>{fmtINR(pricing.rate2per1000)}</strong></div>

        <div className="cb-divider" />

        <div className="cb-row"><span>Price per label (INR)</span><strong>{fmtINR(pricing.sellingPricePerLabel)}</strong></div>
        <div className="cb-row"><span>Price per label (USD)</span><strong>{fmtUSD(pricing.usdPerLabel)}</strong></div>
        <div className="cb-row"><span>Price per 1000 (INR)</span><strong>{fmtINR(pricing.sellingPricePer1000)}</strong></div>
        <div className="cb-row"><span>Price per 1000 (USD)</span><strong>{fmtUSD(pricing.usdPer1000)}</strong></div>

        {Number(totalQty) > 0 && (
          <>
            <div className="cb-divider" />
            <div className="cb-row cb-total">
              <span>Total for {Number(totalQty).toLocaleString('en-IN')} labels</span>
              <strong className="cb-total-val">{fmtINR(pricing.totalCostINR)}</strong>
            </div>
            <div className="cb-row cb-total-usd">
              <span>Total (USD)</span>
              <strong>{fmtUSD(pricing.totalCostUSD)}</strong>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Calculator() {
  const [customerId, setCustomerId] = useState('')
  const [orderId, setOrderId] = useState('')
  const [showNewOrder, setShowNewOrder] = useState(false)
  const [newOrderLabel, setNewOrderLabel] = useState('')
  const [confirm, setConfirm] = useState(null)

  const [labelWidth, setLabelWidth] = useState('')
  const [labelHeight, setLabelHeight] = useState('')

  const [substrateId, setSubstrateId] = useState('')
  const [substratePrice, setSubstratePrice] = useState('')
  const [yieldPct, setYieldPct] = useState(85)
  const [foilId, setFoilId] = useState('')
  const [manualFoilCost, setManualFoilCost] = useState(0)

  const [customCostPerLabel, setCustomCostPerLabel] = useState(0)
  const [profitPct, setProfitPct] = useState(0)
  const [exchangeRate, setExchangeRate] = useState(85)
  const [totalQty, setTotalQty] = useState('')

  const [calculated, setCalculated] = useState(false)
  const [results, setResults] = useState(null)

  const selectedSubstrate = MOCK_SUBSTRATES.find(s => s.id === Number(substrateId))
  const orders = MOCK_ORDERS[customerId] || []
  const foilAddon = MOCK_ADDONS.find(a => a.id === Number(foilId))
  const foilCost = foilAddon ? foilAddon.cost_per_sqm : Number(manualFoilCost) || 0

  const handleSubstrateChange = (e) => {
    const id = e.target.value
    setSubstrateId(id)
    const sub = MOCK_SUBSTRATES.find(s => s.id === Number(id))
    if (sub) setSubstratePrice(sub.cost_per_sqm)
    else setSubstratePrice('')
    setCalculated(false)
  }

  const handleNewOrderClick = () => {
    if (!newOrderLabel.trim()) return
    setConfirm({
      title: 'Create New Order?',
      message: `Create order "${newOrderLabel}" for this customer?`,
      icon: '📋',
      onConfirm: () => { setShowNewOrder(false); setNewOrderLabel(''); setConfirm(null) }
    })
  }

  const canCalculate = labelWidth && labelHeight && substratePrice

  const handleCalculate = () => {
    if (!canCalculate) return
    const cylRows = calcAllCylinders(MOCK_CYLINDERS, Number(labelWidth), Number(labelHeight))
    const matchIdx = findBestMatch(cylRows, Number(labelWidth), Number(labelHeight))
    const yieldIdx = findBestYield(cylRows)
    const subPriceNum = Number(substratePrice) || 0
    const pMatch = calcPricing(cylRows[matchIdx], subPriceNum, Number(yieldPct), foilCost, Number(customCostPerLabel), Number(exchangeRate), Number(profitPct), Number(totalQty))
    const pYield = calcPricing(cylRows[yieldIdx], subPriceNum, Number(yieldPct), foilCost, Number(customCostPerLabel), Number(exchangeRate), Number(profitPct), Number(totalQty))
    setResults({ cylRows, matchIdx, yieldIdx, pMatch, pYield })
    setCalculated(true)
  }

  const sameIdx = results && results.matchIdx === results.yieldIdx

  return (
    <div className="calc-page">

      {confirm && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon">{confirm.icon}</div>
            <h3>{confirm.title}</h3>
            <p>{confirm.message}</p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn-primary" onClick={confirm.onConfirm}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <h1 className="page-title">Cylinder Calculator</h1>
        <p className="page-sub">Fill in all details and hit Calculate to find the best cylinder and cost.</p>
      </div>

      {/* Section 1 */}
      <div className="calc-section">
        <div className="section-head"><span className="section-num">1</span><h2>Customer & Order</h2></div>
        <div className="form-grid">
          <div className="form-group">
            <label>Customer</label>
            <select value={customerId} onChange={e => { setCustomerId(e.target.value); setOrderId(''); setCalculated(false) }}>
              <option value="">— Select customer —</option>
              {MOCK_CUSTOMERS.map(c => <option key={c.id} value={c.id}>{c.name} ({c.country})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Order ID</label>
            <div className="order-select-wrap">
              <select value={orderId} onChange={e => setOrderId(e.target.value)} disabled={!customerId}>
                <option value="">— Select order —</option>
                {orders.map(o => <option key={o.order_id} value={o.order_id}>{o.order_id} — {o.label}</option>)}
              </select>
              <button className="btn-new-order" onClick={() => setShowNewOrder(v => !v)} disabled={!customerId}>+ New</button>
            </div>
          </div>
        </div>
        {showNewOrder && (
          <div className="new-order-row">
            <input placeholder="Order description e.g. Kingfisher Strong 650ml" value={newOrderLabel} onChange={e => setNewOrderLabel(e.target.value)} />
            <button className="btn-primary" onClick={handleNewOrderClick} disabled={!newOrderLabel.trim()}>Create</button>
            <button className="btn-ghost" onClick={() => setShowNewOrder(false)}>Cancel</button>
          </div>
        )}
      </div>

      {/* Section 2 */}
      <div className="calc-section">
        <div className="section-head"><span className="section-num">2</span><h2>Label Dimensions</h2></div>
        <div className="form-grid form-grid--4">
          <div className="form-group">
            <label>Label Width <span className="unit">mm</span></label>
            <input type="number" value={labelWidth} onChange={e => { setLabelWidth(e.target.value); setCalculated(false) }} placeholder="e.g. 64.5" step="0.5" min="1" />
          </div>
          <div className="form-group">
            <label>Label Height <span className="unit">mm</span></label>
            <input type="number" value={labelHeight} onChange={e => { setLabelHeight(e.target.value); setCalculated(false) }} placeholder="e.g. 136" step="0.5" min="1" />
          </div>
        </div>
      </div>

      {/* Section 3 */}
      <div className="calc-section">
        <div className="section-head"><span className="section-num">3</span><h2>Substrate & Foil</h2></div>
        <div className="form-grid form-grid--4">
          <div className="form-group">
            <label>Substrate</label>
            <select value={substrateId} onChange={handleSubstrateChange}>
              <option value="">— Select substrate —</option>
              {MOCK_SUBSTRATES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Substrate Price <span className="unit">₹/m²</span>
              {selectedSubstrate && <span className="field-hint"> (default ₹{selectedSubstrate.cost_per_sqm})</span>}
            </label>
            <input type="number" value={substratePrice} onChange={e => { setSubstratePrice(e.target.value); setCalculated(false) }} placeholder="Enter price" min="0" step="0.5" />
          </div>
          <div className="form-group">
            <label>Yield % <span className="field-hint">(usable paper)</span></label>
            <input type="number" value={yieldPct} onChange={e => { setYieldPct(e.target.value); setCalculated(false) }} min="1" max="100" step="1" />
          </div>
          <div className="form-group">
            <label>Foil Add-on <span className="hint">(optional)</span></label>
            <select value={foilId} onChange={e => { setFoilId(e.target.value); setCalculated(false) }}>
              <option value="">— No foil —</option>
              {MOCK_ADDONS.filter(a => a.type === 'foil').map(a => <option key={a.id} value={a.id}>{a.name} — ₹{a.cost_per_sqm}/m²</option>)}
            </select>
          </div>
          {!foilId && (
            <div className="form-group">
              <label>Manual Foil Cost <span className="unit">₹/m²</span></label>
              <input type="number" value={manualFoilCost} onChange={e => { setManualFoilCost(e.target.value); setCalculated(false) }} min="0" step="0.5" placeholder="0" />
            </div>
          )}
        </div>
      </div>

      {/* Section 4 */}
      <div className="calc-section">
        <div className="section-head"><span className="section-num">4</span><h2>Costs, Profit & Quantity</h2></div>
        <div className="form-grid form-grid--4">
          <div className="form-group">
            <label>Custom Cost <span className="unit">₹ per label</span></label>
            <input type="number" value={customCostPerLabel} onChange={e => { setCustomCostPerLabel(e.target.value); setCalculated(false) }} min="0" step="0.01" placeholder="0" />
          </div>
          <div className="form-group">
            <label>Profit % <span className="field-hint">(on top of cost)</span></label>
            <input type="number" value={profitPct} onChange={e => { setProfitPct(e.target.value); setCalculated(false) }} min="0" step="1" placeholder="e.g. 20" />
          </div>
          <div className="form-group">
            <label>Exchange Rate <span className="unit">₹ per $</span></label>
            <input type="number" value={exchangeRate} onChange={e => { setExchangeRate(e.target.value); setCalculated(false) }} min="1" step="0.5" />
          </div>
          <div className="form-group">
            <label>Total Quantity <span className="field-hint">(number of labels)</span></label>
            <input type="number" value={totalQty} onChange={e => { setTotalQty(e.target.value); setCalculated(false) }} min="1" step="100" placeholder="e.g. 10000" />
          </div>
        </div>
      </div>

      {/* Calculate Button */}
      <div className="calc-btn-wrap">
        <button
          className={`btn-calculate ${!canCalculate ? 'btn-calculate--disabled' : ''}`}
          onClick={handleCalculate}
          disabled={!canCalculate}
        >
          🔢 Calculate
        </button>
        {!canCalculate && <span className="calc-hint">Fill in label dimensions and substrate price to calculate</span>}
      </div>

      {/* Section 5 — Cylinder Table */}
      {calculated && results && (
        <div className="calc-section">
          <div className="section-head"><span className="section-num">5</span><h2>All Cylinders — Reference Table</h2></div>
          <div className="table-legends">
            <span className="legend-badge legend-match">★ Best Size Match</span>
            <span className="legend-badge legend-yield">▲ Best Yield</span>
            {sameIdx && <span className="legend-note">Both are the same cylinder!</span>}
          </div>
          <div className="table-scroll">
            <table className="cyl-table">
              <thead>
                <tr>
                  <th>Teeth</th><th>Circumference</th><th>Around</th>
                  <th>Label Width (mm)</th><th>Paper Size</th>
                  <th>Across</th><th>Label Height (mm)</th><th>Labels/Sheet</th>
                </tr>
              </thead>
              <tbody>
                {results.cylRows.map((r, i) => (
                  <tr key={r.id} className={`${i === results.matchIdx ? 'row-match' : ''} ${i === results.yieldIdx ? 'row-yield' : ''}`}>
                    <td>
                      <span className="teeth-val">{r.teeth}</span>
                      {i === results.matchIdx && !sameIdx && <span className="row-badge row-badge--match">★</span>}
                      {i === results.yieldIdx && !sameIdx && <span className="row-badge row-badge--yield">▲</span>}
                      {sameIdx && i === results.matchIdx && <span className="row-badge row-badge--both">★▲</span>}
                    </td>
                    <td>{fmt2(r.circumference)}</td>
                    <td>{r.around}</td>
                    <td className="highlight-cell">{fmt2(r.labelWidthMM)}</td>
                    <td>{r.paper_size}</td>
                    <td>{r.across}</td>
                    <td className="highlight-cell">{fmt2(r.labelHeightMM)}</td>
                    <td className="bold-cell">{r.labelsPerSheet}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 6 — Results */}
      {calculated && results && (
        <div className="calc-section results-section">
          <div className="section-head"><span className="section-num">6</span><h2>Results</h2></div>

          <div className="results-grid">
            <ResultCard
              row={results.cylRows[results.matchIdx]}
              pricing={results.pMatch}
              label="★ Best Size Match"
              color="teal"
              totalQty={totalQty}
            />
            {!sameIdx && (
              <>
                <div className="vs-divider">VS</div>
                <ResultCard
                  row={results.cylRows[results.yieldIdx]}
                  pricing={results.pYield}
                  label="▲ Best Yield"
                  color="amber"
                  totalQty={totalQty}
                />
              </>
            )}
          </div>

          {!sameIdx && results.pMatch && results.pYield && (
            <div className="comparison-box">
              <h3>💡 Which is better?</h3>
              <div className="cmp-grid">
                <div className="cmp-item">
                  <span>Labels per sheet</span>
                  <div className="cmp-vals">
                    <span className="cmp-match">{results.cylRows[results.matchIdx]?.labelsPerSheet}</span>
                    <span className="cmp-sep">vs</span>
                    <span className="cmp-yield">{results.cylRows[results.yieldIdx]?.labelsPerSheet}</span>
                  </div>
                </div>

                <div className="cmp-item">
                  <span>
                    {Number(totalQty) > 0
                      ? `Cost for ${Number(totalQty).toLocaleString('en-IN')} labels`
                      : 'Selling price / 1000'}
                  </span>
                  <div className="cmp-vals">
                    <span className="cmp-match">
                      {Number(totalQty) > 0
                        ? fmtINR(results.pMatch.totalCostINR)
                        : fmtINR(results.pMatch.sellingPricePer1000)}
                    </span>
                    <span className="cmp-sep">vs</span>
                    <span className="cmp-yield">
                      {Number(totalQty) > 0
                        ? fmtINR(results.pYield.totalCostINR)
                        : fmtINR(results.pYield.sellingPricePer1000)}
                    </span>
                  </div>
                  {Number(totalQty) > 0 && (
                    <span className={`cmp-diff ${results.pYield.totalCostINR < results.pMatch.totalCostINR ? 'cmp-save' : 'cmp-more'}`}>
                      {results.pYield.totalCostINR < results.pMatch.totalCostINR
                        ? `▲ Yield saves ${fmtINR(results.pMatch.totalCostINR - results.pYield.totalCostINR)}`
                        : `★ Match saves ${fmtINR(results.pYield.totalCostINR - results.pMatch.totalCostINR)}`}
                    </span>
                  )}
                </div>

                <div className="cmp-item">
                  <span>Recommended</span>
                  <span className="recommend-val">
                    {results.pYield.sellingPricePer1000 < results.pMatch.sellingPricePer1000
                      ? '▲ Best Yield'
                      : '★ Best Match'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}