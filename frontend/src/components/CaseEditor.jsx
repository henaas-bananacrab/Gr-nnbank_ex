const PRIORITY_OPTIONS = [
  { value: '3', label: 'High' },
  { value: '2', label: 'Medium' },
  { value: '1', label: 'Low' },
]

const STATUS_OPTIONS = [
  { value: '1', label: 'Open' },
  { value: '2', label: 'In progress' },
  { value: '3', label: 'Closed' },
]

export default function CaseEditor({
  mode,
  values,
  departmentOptions = [],
  onChange,
  onSubmit,
  onCancel,
  loading = false,
  submitLabel,
}) {
  return (
    <form className="case-editor" onSubmit={onSubmit}>
      <div className="section-header">
        <div>
          <h3>{mode === 'create' ? 'Create case' : 'Update case'}</h3>
          <p>
            {mode === 'create'
              ? 'Register a new case in the chosen department.'
              : 'Only cases from your own department can be updated.'}
          </p>
        </div>
      </div>

      {mode === 'create' ? (
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="case-title">Title</label>
            <input
              id="case-title"
              name="title"
              value={values.title}
              onChange={onChange}
              placeholder="Short summary"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="case-department">Department</label>
            <select id="case-department" name="department" value={values.department} onChange={onChange} required>
              {departmentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="case-priority">Priority</label>
            <select id="case-priority" name="priority" value={values.priority} onChange={onChange} required>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      <div className="form-field">
        <label htmlFor="case-description">Description</label>
        <textarea
          id="case-description"
          name="description"
          value={values.description}
          onChange={onChange}
          placeholder="Describe the issue, impact, and any steps already taken"
          required={mode === 'create'}
          disabled={mode === 'update'}
        />
      </div>

      {mode === 'create' ? null : (
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="case-status">Status</label>
            <select id="case-status" name="status" value={values.status} onChange={onChange} required>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="case-fix">Fix note</label>
            <textarea
              id="case-fix"
              name="fix"
              value={values.fix}
              onChange={onChange}
              placeholder="Document the fix or next action"
            />
          </div>
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="button-ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
