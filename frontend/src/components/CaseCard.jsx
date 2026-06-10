import { useState } from 'react'

const STATUS_OPTIONS = [
  { value: 1, label: 'Open' },
  { value: 2, label: 'In progress' },
  { value: 3, label: 'Closed' },
]

function CaseCard({ caseItem, canEdit, canDelete, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [status, setStatus] = useState(String(caseItem.statusId || 1))
  const [fix, setFix] = useState(caseItem.fix || '')
  const [isSaving, setIsSaving] = useState(false)

  const handleEdit = () => {
    setStatus(String(caseItem.statusId || 1))
    setFix(caseItem.fix || '')
    setIsEditing(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      await onUpdate(caseItem.id, {
        status: Number(status),
        fix: fix.trim(),
      })
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      `Delete case "${caseItem.title}"? This action cannot be undone.`,
    )

    if (!confirmDelete) {
      return
    }

    await onDelete(caseItem.id)
  }

  return (
    <article className={`case-card ${canEdit ? 'case-card--editable' : ''}`}>
      <div className="case-card__header">
        <div>
          <p className="case-card__eyebrow">Case #{caseItem.id}</p>
          <h3>{caseItem.title}</h3>
        </div>
        <div className="case-card__badges">
          <span className="badge badge--accent">{caseItem.priorityLabel}</span>
          <span className="badge">{caseItem.statusLabel}</span>
          <span className="badge badge--muted">{caseItem.departmentLabel}</span>
        </div>
      </div>

      <p className="case-card__description">{caseItem.description}</p>

      <div className="case-card__meta">
        <span>
          Department: <strong>{caseItem.departmentLabel}</strong>
        </span>
        <span>
          Fix note: <strong>{caseItem.fix || 'Not set yet'}</strong>
        </span>
      </div>

      {isEditing ? (
        <form className="case-card__form" onSubmit={handleSubmit}>
          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Fix note
            <textarea
              rows="3"
              value={fix}
              onChange={(event) => setFix(event.target.value)}
              placeholder="Add resolution details or next steps"
            />
          </label>

          <div className="case-card__actions">
            <button type="submit" className="button button--primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save changes'}
            </button>
            <button
              type="button"
              className="button button--ghost"
              onClick={() => setIsEditing(false)}
              disabled={isSaving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <div className="case-card__actions case-card__actions--split">
        {canEdit ? (
          <button type="button" className="button button--ghost" onClick={handleEdit}>
            Edit case
          </button>
        ) : (
          <span className="case-card__lock">Read-only for other departments</span>
        )}

        {canDelete ? (
          <button type="button" className="button button--danger" onClick={handleDelete}>
            Delete
          </button>
        ) : null}
      </div>
    </article>
  )
}

export default CaseCard