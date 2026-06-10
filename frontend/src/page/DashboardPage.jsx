import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { caseApi } from '../service/api.js'
import CaseCard from '../components/CaseCard.jsx'

const ROLE_LABELS = {
  1: 'Admin',
  2: 'Support',
  3: 'Drift',
  4: 'HR',
  5: 'User',
}

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({
  value,
  label,
}))

const PRIORITY_OPTIONS = [
  { value: 1, label: 'Low' },
  { value: 2, label: 'Medium' },
  { value: 3, label: 'High' },
]

const STATUS_OPTIONS = [
  { value: 1, label: 'Open' },
  { value: 2, label: 'In progress' },
  { value: 3, label: 'Closed' },
]

const defaultCreateForm = (department = '1') => ({
  title: '',
  description: '',
  priority: '1',
  department,
})

const normalizeRoleId = (value) => {
  const numericRole = Number(value)

  if (Number.isFinite(numericRole) && numericRole > 0) {
    return numericRole
  }

  const normalizedLabel = String(value || '').trim().toLowerCase()
  const matchingRole = Object.entries(ROLE_LABELS).find(([, label]) => label.toLowerCase() === normalizedLabel)

  return matchingRole ? Number(matchingRole[0]) : null
}

const formatError = (error, fallback) => error?.response?.data?.message || error?.message || fallback

const normalizeCase = (record) => {
  const departmentId = Number(record.department_id ?? record.role_id ?? record.department ?? 0) || 0
  const priorityId = Number(record.priority_id ?? record.priority ?? 0) || 0
  const statusId = Number(record.status_id ?? record.status ?? 0) || 0

  return {
    id: Number(record.case_id ?? record.id),
    title: record.title ?? 'Untitled case',
    description: record.description ?? '',
    fix: record.fix ?? '',
    priorityId,
    priorityLabel: record.priority_name ?? record.priority ?? `Priority ${priorityId || 'unknown'}`,
    statusId,
    statusLabel: record.status_name ?? record.status ?? (statusId === 3 ? 'Closed' : 'Open'),
    departmentId,
    departmentLabel:
      record.department_name ?? record.role ?? record.department ?? ROLE_LABELS[departmentId] ?? `Role ${departmentId || 'unknown'}`,
  }
}

function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const roleId = useMemo(() => normalizeRoleId(user?.role), [user?.role])
  const roleLabel = ROLE_LABELS[roleId] || String(user?.role || 'Unknown')
  const canCreateCases = [1, 2].includes(roleId)
  const canViewClosedCases = [1, 2].includes(roleId)
  const canDeleteCases = roleId === 1

  const [allCases, setAllCases] = useState([])
  const [departmentCases, setDepartmentCases] = useState([])
  const [closedCases, setClosedCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState({ all: null, department: null, closed: null })
  const [feedback, setFeedback] = useState(null)
  const [createForm, setCreateForm] = useState(() => defaultCreateForm(String(roleId || 1)))
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    let isActive = true

    const loadCases = async () => {
      setLoading(true)
      setFeedback(null)

      const settledResults = await Promise.allSettled([
        caseApi.getCases(),
        roleId ? caseApi.getCasesByDepartment(roleId) : Promise.resolve([]),
        canViewClosedCases ? caseApi.getClosedCases() : Promise.resolve([]),
      ])

      if (!isActive) {
        return
      }

      const [allResult, departmentResult, closedResult] = settledResults

      setAllCases(allResult.status === 'fulfilled' ? allResult.value.map(normalizeCase) : [])
      setDepartmentCases(departmentResult.status === 'fulfilled' ? departmentResult.value.map(normalizeCase) : [])
      setClosedCases(
        canViewClosedCases && closedResult.status === 'fulfilled' ? closedResult.value.map(normalizeCase) : [],
      )

      setErrors({
        all: allResult.status === 'rejected' ? formatError(allResult.reason, 'Failed to load all cases') : null,
        department:
          departmentResult.status === 'rejected' ? formatError(departmentResult.reason, 'Failed to load department cases') : null,
        closed:
          canViewClosedCases && closedResult.status === 'rejected'
            ? formatError(closedResult.reason, 'Failed to load closed cases')
            : null,
      })
      setLoading(false)
    }

    loadCases()

    return () => {
      isActive = false
    }
  }, [canViewClosedCases, roleId])

  const refreshCases = async () => {
    setLoading(true)

    const settledResults = await Promise.allSettled([
      caseApi.getCases(),
      roleId ? caseApi.getCasesByDepartment(roleId) : Promise.resolve([]),
      canViewClosedCases ? caseApi.getClosedCases() : Promise.resolve([]),
    ])

    const [allResult, departmentResult, closedResult] = settledResults

    setAllCases(allResult.status === 'fulfilled' ? allResult.value.map(normalizeCase) : [])
    setDepartmentCases(departmentResult.status === 'fulfilled' ? departmentResult.value.map(normalizeCase) : [])
    setClosedCases(canViewClosedCases && closedResult.status === 'fulfilled' ? closedResult.value.map(normalizeCase) : [])
    setErrors({
      all: allResult.status === 'rejected' ? formatError(allResult.reason, 'Failed to load all cases') : null,
      department:
        departmentResult.status === 'rejected' ? formatError(departmentResult.reason, 'Failed to load department cases') : null,
      closed:
        canViewClosedCases && closedResult.status === 'rejected'
          ? formatError(closedResult.reason, 'Failed to load closed cases')
          : null,
    })
    setLoading(false)
  }

  const handleCreateChange = (event) => {
    const { name, value } = event.target
    setCreateForm((current) => ({ ...current, [name]: value }))
  }

  const handleCreateCase = async (event) => {
    event.preventDefault()

    if (!canCreateCases) {
      setFeedback({ type: 'error', text: 'Your role cannot create cases.' })
      return
    }

    setIsCreating(true)
    setFeedback(null)

    try {
      const response = await caseApi.createCase(
        createForm.title.trim(),
        createForm.description.trim(),
        Number(createForm.priority),
        1,
        Number(createForm.department),
      )

      if (response.data?.success === false) {
        throw new Error(response.data?.message || 'Failed to create case')
      }

      setFeedback({ type: 'success', text: 'Case created successfully.' })
      setCreateForm(defaultCreateForm(String(roleId || 1)))
      await refreshCases()
    } catch (error) {
      setFeedback({ type: 'error', text: formatError(error, 'Failed to create case') })
    } finally {
      setIsCreating(false)
    }
  }

  const handleUpdateCase = async (caseId, payload) => {
    const targetCase = allCases.find((item) => item.id === caseId) || departmentCases.find((item) => item.id === caseId)

    if (!targetCase || targetCase.departmentId !== roleId) {
      throw new Error('You can only update cases assigned to your department.')
    }

    try {
      const response = await caseApi.updateCase(caseId, payload.status, payload.fix || null)

      if (response.data?.success === false) {
        throw new Error(response.data?.message || 'Failed to update case')
      }

      setFeedback({ type: 'success', text: 'Case updated successfully.' })
      await refreshCases()
    } catch (error) {
      setFeedback({ type: 'error', text: formatError(error, 'Failed to update case') })
      throw error
    }
  }

  const handleDeleteCase = async (caseId) => {
    if (!canDeleteCases) {
      setFeedback({ type: 'error', text: 'Only admin users can delete cases.' })
      return
    }

    try {
      const response = await caseApi.deleteCase(caseId)

      if (response.data?.success === false) {
        throw new Error(response.data?.message || 'Failed to delete case')
      }

      setFeedback({ type: 'success', text: 'Case deleted successfully.' })
      await refreshCases()
    } catch (error) {
      setFeedback({ type: 'error', text: formatError(error, 'Failed to delete case') })
      throw error
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="dashboard-shell">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">GreenBank case management</p>
          <h1>Case operations dashboard</h1>
          <p className="dashboard-hero__copy">
            View all cases, inspect department-specific cases, and perform role-restricted actions against the live API.
          </p>
        </div>

        <div className="dashboard-hero__panel">
          <div>
            <span className="dashboard-hero__label">Signed in as</span>
            <strong>{user?.username || 'Unknown user'}</strong>
          </div>
          <div>
            <span className="dashboard-hero__label">Role</span>
            <strong>
              {roleLabel} {roleId ? `(Role ${roleId})` : ''}
            </strong>
          </div>
          <button type="button" className="button button--ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </section>

      <section className="summary-grid" aria-label="Access summary">
        <article className="summary-card">
          <span>All cases</span>
          <strong>{allCases.length}</strong>
        </article>
        <article className="summary-card">
          <span>Department cases</span>
          <strong>{departmentCases.length}</strong>
        </article>
        <article className="summary-card">
          <span>Closed cases</span>
          <strong>{canViewClosedCases ? closedCases.length : 'Locked'}</strong>
        </article>
      </section>

      {feedback ? (
        <div className={`feedback feedback--${feedback.type}`} role="status" aria-live="polite">
          {feedback.text}
        </div>
      ) : null}

      {canCreateCases ? (
        <section className="panel panel--form">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Create case</p>
              <h2>Open a new case</h2>
            </div>
            <p>Admins and support users can create cases for any department.</p>
          </div>

          <form className="case-form" onSubmit={handleCreateCase}>
            <label>
              Title
              <input
                name="title"
                type="text"
                value={createForm.title}
                onChange={handleCreateChange}
                required
              />
            </label>

            <label className="case-form__wide">
              Description
              <textarea
                name="description"
                rows="4"
                value={createForm.description}
                onChange={handleCreateChange}
                required
              />
            </label>

            <label>
              Priority
              <select name="priority" value={createForm.priority} onChange={handleCreateChange}>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Department
              <select name="department" value={createForm.department} onChange={handleCreateChange}>
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" className="button button--primary" disabled={isCreating}>
              {isCreating ? 'Creating...' : 'Create case'}
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">All cases</p>
            <h2>All available cases</h2>
          </div>
          <p>Visible to all authenticated users.</p>
        </div>

        {loading ? <p className="section-state">Loading all cases...</p> : null}
        {errors.all ? <p className="section-state section-state--error">{errors.all}</p> : null}
        {!loading && !errors.all && allCases.length === 0 ? (
          <p className="section-state">No cases were returned by the API.</p>
        ) : null}

        <div className="case-grid">
          {allCases.map((caseItem) => (
            <CaseCard
              key={caseItem.id}
              caseItem={caseItem}
              canEdit={caseItem.departmentId === roleId}
              canDelete={canDeleteCases}
              onUpdate={handleUpdateCase}
              onDelete={handleDeleteCase}
            />
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Department cases</p>
            <h2>Cases assigned to your department</h2>
          </div>
          <p>Only cases that match the logged-in user role are editable.</p>
        </div>

        {loading ? <p className="section-state">Loading department cases...</p> : null}
        {errors.department ? <p className="section-state section-state--error">{errors.department}</p> : null}
        {!loading && !errors.department && departmentCases.length === 0 ? (
          <p className="section-state">No department cases were returned.</p>
        ) : null}

        <div className="case-grid">
          {departmentCases.map((caseItem) => (
            <CaseCard
              key={caseItem.id}
              caseItem={caseItem}
              canEdit={true}
              canDelete={canDeleteCases}
              onUpdate={handleUpdateCase}
              onDelete={handleDeleteCase}
            />
          ))}
        </div>
      </section>

      {canViewClosedCases ? (
        <section className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Closed cases</p>
              <h2>Closed case archive</h2>
            </div>
            <p>Restricted to admins and support users.</p>
          </div>

          {loading ? <p className="section-state">Loading closed cases...</p> : null}
          {errors.closed ? <p className="section-state section-state--error">{errors.closed}</p> : null}
          {!loading && !errors.closed && closedCases.length === 0 ? (
            <p className="section-state">No closed cases were returned.</p>
          ) : null}

          <div className="case-grid">
            {closedCases.map((caseItem) => (
              <CaseCard
                key={caseItem.id}
                caseItem={caseItem}
                canEdit={caseItem.departmentId === roleId}
                canDelete={canDeleteCases}
                onUpdate={handleUpdateCase}
                onDelete={handleDeleteCase}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  )
}

export default DashboardPage