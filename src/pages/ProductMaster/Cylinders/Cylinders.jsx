import { useState } from 'react'
import { MOCK_CYLINDERS } from '../../../services/mockData'
import './Cylinders.css'

const PITCH = 3.175

export default function Cylinders() {
  const [cylinders, setCylinders] = useState(
    MOCK_CYLINDERS.map(c => ({ ...c, enabled: true }))
  )
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ teeth: '', paper_size: '' })
  const [confirm, setConfirm] = useState(null)

  const handleAdd = () => {
    if (!form.teeth || !form.paper_size) return
    setConfirm({
      type: 'add',
      title: 'Add Cylinder?',
      message: `Add cylinder with ${form.teeth} teeth and paper size ${form.paper_size}mm?`,
      icon: '➕',
      onConfirm: () => {
        setCylinders(prev => [...prev, {
          id: Date.now(),
          teeth: Number(form.teeth),
          paper_size: Number(form.paper_size),
          enabled: true
        }])
        setForm({ teeth: '', paper_size: '' })
        setShowAdd(false)
        setConfirm(null)
      }
    })
  }

  const handleEdit = (c) => {
    setEditId(c.id)
    setForm({ teeth: c.teeth, paper_size: c.paper_size })
    setShowAdd(false)
  }

  const handleUpdate = () => {
    const original = cylinders.find(c => c.id === editId)
    setConfirm({
      type: 'edit',
      title: 'Save Changes?',
      message: `Update cylinder ${original.teeth} teeth to ${form.teeth} teeth, paper size ${form.paper_size}mm?`,
      icon: '✏️',
      onConfirm: () => {
        setCylinders(prev =>
          prev.map(c => c.id === editId
            ? { ...c, teeth: Number(form.teeth), paper_size: Number(form.paper_size) }
            : c
          )
        )
        setEditId(null)
        setConfirm(null)
      }
    })
  }

  const handleToggle = (c) => {
    setConfirm({
      type: 'toggle',
      title: c.enabled ? 'Deactivate Cylinder?' : 'Activate Cylinder?',
      message: c.enabled
        ? `Cylinder with ${c.teeth} teeth will be hidden from the calculator.`
        : `Cylinder with ${c.teeth} teeth will appear in the calculator again.`,
      icon: c.enabled ? '🚫' : '✅',
      enabled: c.enabled,
      onConfirm: () => {
        setCylinders(prev =>
          prev.map(x => x.id === c.id ? { ...x, enabled: !x.enabled } : x)
        )
        setConfirm(null)
      }
    })
  }

  return (
    <div className="pm-page">

      {/* Confirm Modal */}
      {confirm && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-icon">{confirm.icon}</div>
            <h3>{confirm.title}</h3>
            <p>{confirm.message}</p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
              <button
                className={`btn-primary ${confirm.type === 'toggle' && confirm.enabled ? 'btn-danger' : ''}`}
                onClick={confirm.onConfirm}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">Cylinders</h1>
          <p className="page-sub">Manage printing cylinders. Circumference = Teeth × 3.175</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => { setShowAdd(v => !v); setEditId(null); setForm({ teeth: '', paper_size: '' }) }}
        >
          + Add Cylinder
        </button>
      </div>

      {(showAdd || editId) && (
        <div className="pm-form-card">
          <h3>{editId ? 'Edit Cylinder' : 'Add New Cylinder'}</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Teeth</label>
              <input
                type="number"
                value={form.teeth}
                onChange={e => setForm(f => ({ ...f, teeth: e.target.value }))}
                placeholder="e.g. 125"
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Paper Size <span className="unit">(mm)</span></label>
              <input
                type="number"
                value={form.paper_size}
                onChange={e => setForm(f => ({ ...f, paper_size: e.target.value }))}
                placeholder="e.g. 340"
                min="1"
              />
            </div>
            <div className="form-group">
              <label>Circumference <span className="hint">(auto-calculated)</span></label>
              <input
                value={form.teeth ? (Number(form.teeth) * PITCH).toFixed(2) + ' mm' : '—'}
                readOnly
                className="readonly-input"
              />
            </div>
          </div>
          <div className="form-actions">
            <button
              className="btn-primary"
              onClick={editId ? handleUpdate : handleAdd}
              disabled={!form.teeth || !form.paper_size}
            >
              {editId ? 'Update Cylinder' : 'Add Cylinder'}
            </button>
            <button className="btn-ghost" onClick={() => { setShowAdd(false); setEditId(null) }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="pm-table-card">
        <table className="pm-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Teeth</th>
              <th>Circumference (mm)</th>
              <th>Paper Size (mm)</th>
              <th>Paper + 20 (mm)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cylinders.map((c, i) => (
              <tr key={c.id} className={!c.enabled ? 'row-disabled' : ''}>
                <td className="idx-cell">{i + 1}</td>
                <td><span className="teeth-pill">{c.teeth}</span></td>
                <td className="circ-cell">{(c.teeth * PITCH).toFixed(2)}</td>
                <td>{c.paper_size}</td>
                <td>{c.paper_size + 20}</td>
                <td>
                  <span className={`status-pill ${c.enabled ? 'status-enabled' : 'status-disabled'}`}>
                    {c.enabled ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="action-btns">
                    <button
                      className="act-btn act-edit"
                      onClick={() => handleEdit(c)}
                      disabled={!c.enabled}
                    >
                      Edit
                    </button>
                    <button
                      className={`act-btn ${c.enabled ? 'act-disable' : 'act-enable'}`}
                      onClick={() => handleToggle(c)}
                    >
                      {c.enabled ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="formula-note">
        <strong>Formula:</strong> Circumference = Teeth × 3.175 &nbsp;|&nbsp; Paper + 20 is the actual working paper width including gap
      </div>
    </div>
  )
}