import { useState } from 'react'
import { MOCK_SUBSTRATES } from '../../../services/mockData'
import './Substrates.css'

export default function Substrates() {
  const [substrates, setSubstrates] = useState(
    MOCK_SUBSTRATES.map(s => ({ ...s, enabled: true }))
  )
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', cost_per_sqm: '' })
  const [search, setSearch] = useState('')
  const [confirm, setConfirm] = useState(null)

  const filtered = substrates.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = () => setConfirm({ type: 'add', form })

  const confirmAdd = () => {
    setSubstrates(prev => [...prev, { ...confirm.form, id: Date.now(), enabled: true }])
    setForm({ name: '', cost_per_sqm: '' })
    setShowAdd(false)
    setConfirm(null)
  }

  const handleEdit = (s) => {
    setEditId(s.id)
    setForm({ name: s.name, cost_per_sqm: s.cost_per_sqm })
    setShowAdd(false)
  }

  const handleUpdate = () => {
    const original = substrates.find(s => s.id === editId)
    setConfirm({ type: 'edit', id: editId, name: original.name, form })
  }

  const confirmUpdate = () => {
    setSubstrates(prev =>
      prev.map(s => s.id === confirm.id ? { ...s, ...confirm.form } : s)
    )
    setEditId(null)
    setConfirm(null)
  }

  const handleToggle = (s) => {
    setConfirm({ type: 'toggle', id: s.id, name: s.name, enabled: s.enabled })
  }

  const confirmToggle = () => {
    setSubstrates(prev =>
      prev.map(s => s.id === confirm.id ? { ...s, enabled: !s.enabled } : s)
    )
    setConfirm(null)
  }

  return (
    <div className="pm-page">

      {confirm && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon">
              {confirm.type === 'add' ? '➕' : confirm.type === 'edit' ? '✏️' : confirm.enabled ? '🚫' : '✅'}
            </div>
            <h3>
              {confirm.type === 'add' && 'Add Substrate?'}
              {confirm.type === 'edit' && 'Save Changes?'}
              {confirm.type === 'toggle' && confirm.enabled && 'Disable Substrate?'}
              {confirm.type === 'toggle' && !confirm.enabled && 'Enable Substrate?'}
            </h3>
            <p>
              {confirm.type === 'add' && `Add "${confirm.form.name}" with cost ₹${confirm.form.cost_per_sqm}/m²?`}
              {confirm.type === 'edit' && `Update "${confirm.name}" to new values?`}
              {confirm.type === 'toggle' && confirm.enabled && `"${confirm.name}" will be hidden from calculator.`}
              {confirm.type === 'toggle' && !confirm.enabled && `"${confirm.name}" will appear in calculator again.`}
            </p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button
                className={`btn-primary ${confirm.type === 'toggle' && confirm.enabled ? 'btn-danger' : ''}`}
                onClick={
                  confirm.type === 'add' ? confirmAdd :
                  confirm.type === 'edit' ? confirmUpdate :
                  confirmToggle
                }
              >
                {confirm.type === 'add' && 'Yes, Add'}
                {confirm.type === 'edit' && 'Yes, Save'}
                {confirm.type === 'toggle' && confirm.enabled && 'Yes, Disable'}
                {confirm.type === 'toggle' && !confirm.enabled && 'Yes, Enable'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Substrates</h1>
          <p className="page-sub">Manage substrate materials. Disabled substrates won't appear in the calculator.</p>
        </div>
        <button className="btn-primary" onClick={() => { setShowAdd(v => !v); setEditId(null); setForm({ name: '', cost_per_sqm: '' }) }}>
          + Add Substrate
        </button>
      </div>

      {(showAdd || editId) && (
        <div className="pm-form-card">
          <h3>{editId ? 'Edit Substrate' : 'Add New Substrate'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Substrate Name</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Mirror Coat Paper"
              />
            </div>
            <div className="form-group">
              <label>Cost per m² <span className="unit">(₹)</span></label>
              <input
                type="number"
                value={form.cost_per_sqm}
                onChange={e => setForm(f => ({ ...f, cost_per_sqm: Number(e.target.value) }))}
                min="0" step="0.5" placeholder="e.g. 14"
              />
            </div>
          </div>
          <div className="form-actions">
            <button
              className="btn-primary"
              onClick={editId ? handleUpdate : handleAdd}
              disabled={!form.name || form.cost_per_sqm === ''}
            >
              {editId ? 'Update Substrate' : 'Add Substrate'}
            </button>
            <button className="btn-ghost" onClick={() => { setShowAdd(false); setEditId(null) }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="pm-toolbar">
        <input
          className="search-input"
          placeholder="Search substrates..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <span className="count-badge">{filtered.length} total</span>
        <span className="count-badge enabled-badge">{substrates.filter(s => s.enabled).length} enabled</span>
      </div>

      <div className="pm-table-card">
        <table className="pm-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Substrate Name</th>
              <th>Cost / m² (₹)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={s.id} className={!s.enabled ? 'row-disabled' : ''}>
                <td className="idx-cell">{i + 1}</td>
                <td><strong className={!s.enabled ? 'text-muted' : ''}>{s.name}</strong></td>
                <td className="cost-cell">₹ {s.cost_per_sqm}</td>
                <td>
                  <span className={`status-pill ${s.enabled ? 'status-enabled' : 'status-disabled'}`}>
                    {s.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td>
                  <div className="action-btns">
                    <button className="act-btn act-edit" onClick={() => handleEdit(s)} disabled={!s.enabled}>
                      Edit
                    </button>
                    <button
                      className={`act-btn ${s.enabled ? 'act-disable' : 'act-enable'}`}
                      onClick={() => handleToggle(s)}
                    >
                      {s.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}