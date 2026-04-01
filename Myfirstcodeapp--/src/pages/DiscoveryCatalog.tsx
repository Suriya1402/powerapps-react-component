import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell,
} from 'recharts'
import {
  DEMANDS,
  DEPARTMENTS,
  DIVISIONS,
  type Demand,
  type DemandStatus,
  type ApprovalStatus,
  type DemandType,
  type Priority,
} from './disc/data'
import '../discovery-catalog.css'
import Icon from '../components/Icon'

// ── Formatters ────────────────────────────────────────────────
function fmtDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

// ── Badge helpers ─────────────────────────────────────────────
const STATUS_META: Record<DemandStatus, { cls: string; icon: string }> = {
  'Submitted':      { cls: 'dc-badge-submitted',   icon: 'bi-send'              },
  'Under Review':   { cls: 'dc-badge-review',      icon: 'bi-hourglass-split'   },
  'Approved':       { cls: 'dc-badge-approved',    icon: 'bi-check-circle-fill' },
  'In Development': { cls: 'dc-badge-development', icon: 'bi-code-slash'        },
  'In Testing':     { cls: 'dc-badge-testing',     icon: 'bi-bug'               },
  'Delivered':      { cls: 'dc-badge-delivered',   icon: 'bi-check2-all'        },
  'Rejected':       { cls: 'dc-badge-rejected',    icon: 'bi-x-circle-fill'     },
  'On Hold':        { cls: 'dc-badge-onhold',      icon: 'bi-pause-circle-fill' },
}
const APPROVAL_META: Record<ApprovalStatus, { cls: string }> = {
  'Pending':     { cls: 'dc-appr-pending'     },
  'Approved':    { cls: 'dc-appr-approved'    },
  'Conditional': { cls: 'dc-appr-conditional' },
  'Rejected':    { cls: 'dc-appr-rejected'    },
}
const PRIORITY_META: Record<Priority, { cls: string }> = {
  Critical: { cls: 'dc-pri-critical' },
  High:     { cls: 'dc-pri-high'     },
  Medium:   { cls: 'dc-pri-medium'   },
  Low:      { cls: 'dc-pri-low'      },
}

function StatusBadge({ status }: { status: DemandStatus }) {
  const m = STATUS_META[status]
  return <span className={`dc-badge ${m.cls}`}><Icon name={m.icon} /> {status}</span>
}
function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  return <span className={`dc-appr-badge ${APPROVAL_META[status].cls}`}>{status}</span>
}
function TypeBadge({ type }: { type: DemandType }) {
  return (
    <span className={type === 'AI' ? 'dc-type-ai' : 'dc-type-nonai'}>
      {type === 'AI' ? <><Icon name="bi-cpu" /> AI</> : <><Icon name="bi-gear" /> Non-AI</>}
    </span>
  )
}
function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`dc-pri-badge ${PRIORITY_META[priority].cls}`}>{priority}</span>
}

// ── KPI strip ─────────────────────────────────────────────────
function KpiStrip({ demands }: { demands: Demand[] }) {
  const total     = demands.length
  const aiCount   = demands.filter(d => d.type === 'AI').length
  const delivered = demands.filter(d => d.status === 'Delivered').length
  const inFlight  = demands.filter(d => ['Approved', 'In Development', 'In Testing'].includes(d.status)).length
  const pending   = demands.filter(d => ['Submitted', 'Under Review'].includes(d.status)).length
  const avgRoi    = Math.round(demands.reduce((s, d) => s + d.roi, 0) / (demands.length || 1))

  const kpis = [
    { label: 'Total Demands',  value: total,        icon: 'bi-collection',     bg: 'rgba(0,51,102,0.08)',   color: '#003366' },
    { label: 'AI Demands',     value: aiCount,      icon: 'bi-cpu',            bg: 'rgba(124,58,237,0.1)',  color: '#6d28d9' },
    { label: 'Delivered',      value: delivered,    icon: 'bi-check2-all',     bg: 'rgba(22,163,74,0.1)',   color: '#16a34a' },
    { label: 'In Flight',      value: inFlight,     icon: 'bi-rocket-takeoff', bg: 'rgba(245,166,35,0.12)', color: '#b07d10' },
    { label: 'Pending Review', value: pending,      icon: 'bi-hourglass-split',bg: 'rgba(37,99,235,0.10)',  color: '#2563eb' },
    { label: 'Avg. ROI',       value: `${avgRoi}%`, icon: 'bi-graph-up-arrow', bg: 'rgba(16,185,129,0.1)',  color: '#059669' },
  ]
  return (
    <div className="dc-kpi-strip">
      {kpis.map(k => (
        <div key={k.label} className="dc-kpi-card">
          <div className="dc-kpi-icon" style={{ background: k.bg, color: k.color }}>
            <Icon name={k.icon} />
          </div>
          <div>
            <div className="dc-kpi-value" style={{ color: k.color }}>{k.value}</div>
            <div className="dc-kpi-label">{k.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Custom tooltip ────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; fill: string }[]; label?: string
}) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((s, p) => s + p.value, 0)
  return (
    <div className="dc-chart-tooltip">
      <div className="dc-chart-tooltip-label">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="dc-chart-tooltip-row">
          <span className="dc-chart-tooltip-dot" style={{ background: p.fill }} />
          <span>{p.name}</span>
          <strong>{p.value}</strong>
        </div>
      ))}
      {payload.length > 1 && (
        <div className="dc-chart-tooltip-total">Total: <strong>{total}</strong></div>
      )}
    </div>
  )
}

// ── Chart 1: Division-wise Demands (AI vs Non-AI stacked) ─────
function DivisionDemandsChart() {
  const data = DIVISIONS
    .map(div => ({
      name: div.length > 20 ? div.slice(0, 18) + '…' : div,
      fullName: div,
      AI:       DEMANDS.filter(d => d.division === div && d.type === 'AI').length,
      'Non-AI': DEMANDS.filter(d => d.division === div && d.type === 'Non-AI').length,
    }))
    .filter(r => r.AI + r['Non-AI'] > 0)
    .sort((a, b) => (b.AI + b['Non-AI']) - (a.AI + a['Non-AI']))

  return (
    <div className="dc-chart-card">
      <div className="dc-chart-title">
        <Icon name="bi-diagram-3-fill" />
        Division-wise Demands
        <span className="dc-chart-subtitle">AI vs Non-AI split across all divisions</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 32, left: 8, bottom: 4 }}
          barSize={16}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false} tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category" dataKey="name"
            tick={{ fontSize: 11, fill: '#374151' }}
            axisLine={false} tickLine={false}
            width={130}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,51,102,0.04)' }} />
          <Legend
            iconType="circle" iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
          <Bar dataKey="AI"     stackId="a" fill="#7c3aed" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Non-AI" stackId="a" fill="#0891b2" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ── Chart 2: Delivery Health by Priority ─────────────────────
// Stacked bar per priority: Delivered | In Flight | In Review | Blocked
// Shows management if critical/high-priority demands are actually being delivered
function DeliveryHealthChart() {
  const priorities: Priority[] = ['Critical', 'High', 'Medium', 'Low']
  const PRIORITY_COLORS: Record<Priority, string> = {
    Critical: '#dc2626', High: '#d97706', Medium: '#2563eb', Low: '#6b7280',
  }

  const data = priorities.map(p => {
    const group = DEMANDS.filter(d => d.priority === p)
    return {
      name: p,
      color: PRIORITY_COLORS[p],
      Delivered:   group.filter(d => d.status === 'Delivered').length,
      'In Flight': group.filter(d => ['Approved', 'In Development', 'In Testing'].includes(d.status)).length,
      'In Review': group.filter(d => ['Submitted', 'Under Review'].includes(d.status)).length,
      Blocked:     group.filter(d => ['On Hold', 'Rejected'].includes(d.status)).length,
    }
  }).filter(r => r.Delivered + r['In Flight'] + r['In Review'] + r.Blocked > 0)

  return (
    <div className="dc-chart-card">
      <div className="dc-chart-title">
        <Icon name="bi-activity" />
        Delivery Health by Priority
        <span className="dc-chart-subtitle">Pipeline stage distribution across demand priorities</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={data}
          margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
          barSize={36}
        >
          
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false} tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(0,51,102,0.04)' }} />
          <Legend
            iconType="circle" iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
          <Bar dataKey="Delivered"   stackId="s" fill="#15803d" />
          <Bar dataKey="In Flight"   stackId="s" fill="#d97706" />
          <Bar dataKey="In Review"   stackId="s" fill="#2563eb" />
          <Bar dataKey="Blocked"     stackId="s" fill="#dc2626" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      {/* Inline legend for priority colours */}
      <div className="dc-health-note">
        <Icon name="bi-info-circle" />
        <span><strong>Blocked</strong> = On Hold + Rejected &nbsp;·&nbsp;
        <strong>In Flight</strong> = Approved + In Development + In Testing</span>
      </div>
    </div>
  )
}

// ── Demand Detail Modal ───────────────────────────────────────
function DemandModal({ demand: d, onClose }: { demand: Demand; onClose: () => void }) {
  const statusProgress: DemandStatus[] = [
    'Submitted', 'Under Review', 'Approved', 'In Development', 'In Testing', 'Delivered',
  ]
  const currentIdx = statusProgress.indexOf(d.status)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel dc-modal-wide" onClick={e => e.stopPropagation()}>
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, var(--dewa-navy) 0%, #004d99 100%)' }}>
          <div className="modal-header-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
              <span className="dc-demand-id-tag">{d.id}</span>
              <TypeBadge type={d.type} />
              <PriorityBadge priority={d.priority} />
            </div>
            <div className="modal-title" style={{ color: '#fff' }}>{d.title}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <StatusBadge status={d.status} />
              <ApprovalBadge status={d.approvalStatus} />
            </div>
          </div>
          <button className="modal-close" onClick={onClose} style={{ color: 'rgba(255,255,255,0.7)' }}>
            <Icon name="bi-x-lg" />
          </button>
        </div>

        <div className="modal-body">
          {/* Progress tracker */}
          {!['Rejected', 'On Hold'].includes(d.status) && (
            <div className="dc-progress-track">
              {statusProgress.map((s, i) => (
                <div key={s} className={`dc-progress-step${i <= currentIdx ? ' done' : ''}${i === currentIdx ? ' current' : ''}`}>
                  <div className="dc-progress-dot">
                    {i < currentIdx ? <Icon name="bi-check-lg" /> : i + 1}
                  </div>
                  <div className="dc-progress-label">{s}</div>
                  {i < statusProgress.length - 1 && (
                    <div className={`dc-progress-line${i < currentIdx ? ' done' : ''}`} />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Overview */}
          <div className="modal-section">
            <div className="modal-section-title"><Icon name="bi-file-text" /> Overview</div>
            <p className="modal-desc">{d.description}</p>
          </div>

          {/* Demand details */}
          <div className="modal-section">
            <div className="modal-section-title"><Icon name="bi-info-circle" /> Demand Details</div>
            <div className="dc-meta-grid">
              {[
                { label: 'Category',         value: d.category },
                { label: 'Technology',        value: d.technology },
                { label: 'Complexity',        value: d.complexity },
                { label: 'Department',        value: d.department },
                { label: 'Division',          value: d.division },
                { label: 'Raised By',         value: d.raisedBy },
                { label: 'Project Sponsor',   value: d.projectSponsor },
                { label: 'Date Submitted',    value: fmtDate(d.submissionDate) },
                { label: 'Expected Delivery', value: fmtDate(d.expectedDeliveryDate) },
                { label: 'Actual Delivery',   value: fmtDate(d.actualDeliveryDate) },
              ].map(cell => (
                <div key={cell.label} className="modal-meta-cell">
                  <div className="modal-meta-label">{cell.label}</div>
                  <div className="modal-meta-value">{cell.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Approval */}
          <div className="modal-section">
            <div className="modal-section-title"><Icon name="bi-shield-check" /> Approval</div>
            <div className="dc-meta-grid">
              <div className="modal-meta-cell">
                <div className="modal-meta-label">Approver</div>
                <div className="modal-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div className="dc-mini-avatar">{initials(d.approver)}</div>
                  {d.approver}
                </div>
              </div>
              <div className="modal-meta-cell">
                <div className="modal-meta-label">Approval Status</div>
                <div className="modal-meta-value"><ApprovalBadge status={d.approvalStatus} /></div>
              </div>
              <div className="modal-meta-cell">
                <div className="modal-meta-label">Approval Date</div>
                <div className="modal-meta-value">{fmtDate(d.approvalDate)}</div>
              </div>
              {d.approvalRemarks && (
                <div className="modal-meta-cell dc-meta-span2">
                  <div className="modal-meta-label">Remarks</div>
                  <div className="modal-meta-value" style={{ fontWeight: 400, fontSize: 13, color: '#374151' }}>{d.approvalRemarks}</div>
                </div>
              )}
            </div>
          </div>

          {/* Benefit & ROI */}
          <div className="modal-section">
            <div className="modal-section-title"><Icon name="bi-graph-up-arrow" /> Benefit Realization &amp; ROI</div>
            <div className="dc-benefit-block">
              <div className="dc-benefit-text">{d.benefitDescription}</div>
              <div className="dc-benefit-row">
                <div className="dc-benefit-chip">
                  <Icon name="bi-currency-dirham" />
                  <span>{d.quantifiedBenefit}</span>
                </div>
                <div className="dc-benefit-chip dc-benefit-chip-score">
                  <Icon name="bi-star-fill" />
                  <span>Business Value: {d.businessValueScore}/10</span>
                </div>
                <div className="dc-benefit-chip dc-benefit-chip-roi">
                  <Icon name="bi-graph-up-arrow" />
                  <span>ROI: {d.roi}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* D2D link */}
          <div className="dc-d2d-link-row">
            <Icon name="bi-link-45deg" />
            <span>D2D System Link:</span>
            <span className="dc-d2d-url">{d.demandUrl}</span>
            <a href={d.demandUrl} target="_blank" rel="noreferrer" className="dc-open-btn">
              <Icon name="bi-box-arrow-up-right" /> Open in D2D
            </a>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 4 }}>
            <button
              onClick={onClose}
              style={{ padding: '9px 22px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────
export default function DiscoveryCatalog() {
  const [search,       setSearch]       = useState('')
  const [statusFilter, setStatusFilter] = useState<DemandStatus | 'All'>('All')
  const [typeFilter,   setTypeFilter]   = useState<DemandType | 'All'>('All')
  const [deptFilter,   setDeptFilter]   = useState('All')
  const [divFilter,    setDivFilter]    = useState('All')
  const [apprFilter,   setApprFilter]   = useState<ApprovalStatus | 'All'>('All')
  const [selected,     setSelected]     = useState<Demand | null>(null)
  const [sortKey,      setSortKey]      = useState<'id' | 'title' | 'submissionDate'>('submissionDate')
  const [sortDir,      setSortDir]      = useState<'asc' | 'desc'>('desc')

  const filtered = useMemo(() => {
    let list = DEMANDS.filter(d => {
      const q = search.toLowerCase()
      const matchQ = !q ||
        d.id.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.raisedBy.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.technology.toLowerCase().includes(q)
      const matchS  = statusFilter === 'All' || d.status === statusFilter
      const matchT  = typeFilter   === 'All' || d.type === typeFilter
      const matchD  = deptFilter   === 'All' || d.department === deptFilter
      const matchDv = divFilter    === 'All' || d.division === divFilter
      const matchA  = apprFilter   === 'All' || d.approvalStatus === apprFilter
      return matchQ && matchS && matchT && matchD && matchDv && matchA
    })
    list = [...list].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey])
      return sortDir === 'asc' ? cmp : -cmp
    })
    return list
  }, [search, statusFilter, typeFilter, deptFilter, divFilter, apprFilter, sortKey, sortDir])

  function toggleSort(key: typeof sortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  function SortIcon({ col }: { col: typeof sortKey }) {
    if (sortKey !== col) return <Icon name="bi-arrow-down-up dc-sort-icon muted" />
    return sortDir === 'asc'
      ? <Icon name="bi-sort-up dc-sort-icon" />
      : <Icon name="bi-sort-down dc-sort-icon" />
  }

  const DEMAND_STATUSES: DemandStatus[] = [
    'Submitted', 'Under Review', 'Approved', 'In Development', 'In Testing', 'Delivered', 'Rejected', 'On Hold',
  ]

  // Priority colour dots for table
  const PRIORITY_DOT: Record<Priority, string> = {
    Critical: '#dc2626', High: '#d97706', Medium: '#2563eb', Low: '#9ca3af',
  }

  return (
    <div>
      <div className="page-header">
        <h1 style={{ padding: '5px' }}>Discovery Catalog</h1>
        <p>Demand-to-Delivery pipeline — all demands, statuses, approvals, benefits &amp; ROI across DEWA divisions</p>
      </div>

      <KpiStrip demands={DEMANDS} />

      {/* ── Two charts ── */}
      <div className="dc-charts-row">
        <DivisionDemandsChart />
        <DeliveryHealthChart />
      </div>

      {/* Filter bar */}
      <div className="dc-filter-bar">
        <div className="dc-search-wrap">
          <Icon name="bi-search dc-search-icon" />
          <input
            className="dc-search-input"
            placeholder="Search demand ID, title, raised by, technology…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="dc-search-clear" onClick={() => setSearch('')} title="Clear">
              <Icon name="bi-x" />
            </button>
          )}
        </div>

        <div className="dc-filter-group">
          <div className="prog-status-pills">
            {(['All', ...DEMAND_STATUSES] as (DemandStatus | 'All')[]).map(s => (
              <button
                key={s}
                className={`prog-pill${statusFilter === s ? ' active' : ''}`}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="dc-selects-row">
          <select className="prog-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value as DemandType | 'All')}>
            <option value="All">All Types</option>
            <option value="AI">AI</option>
            <option value="Non-AI">Non-AI</option>
          </select>
          <select className="prog-select" value={apprFilter} onChange={e => setApprFilter(e.target.value as ApprovalStatus | 'All')}>
            <option value="All">All Approvals</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Conditional">Conditional</option>
            <option value="Rejected">Rejected</option>
          </select>
          <select className="prog-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="All">All Departments</option>
            {DEPARTMENTS.map(dep => <option key={dep}>{dep}</option>)}
          </select>
          <select className="prog-select" value={divFilter} onChange={e => setDivFilter(e.target.value)}>
            <option value="All">All Divisions</option>
            {DIVISIONS.map(div => <option key={div}>{div}</option>)}
          </select>
          <span className="prog-result-count">{filtered.length} of {DEMANDS.length} demands</span>
        </div>
      </div>

      {/* Table — 9 columns (ROI, Approver, Score removed) */}
      <div className="dc-table-wrap">
        <table className="dc-table">
          <thead>
            <tr>
              <th className="dc-th-sortable" onClick={() => toggleSort('id')}>
                Demand ID <SortIcon col="id" />
              </th>
              <th className="dc-th-sortable" onClick={() => toggleSort('title')}>
                Title <SortIcon col="title" />
              </th>
              <th>Type / Category</th>
              <th>Status</th>
              <th>Department / Division</th>
              <th>Raised By</th>
              <th className="dc-th-sortable" onClick={() => toggleSort('submissionDate')}>
                Submitted <SortIcon col="submissionDate" />
              </th>
              <th>Approval</th>
              <th>D2D Link</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="dc-empty-row">
                  <Icon name="bi-inbox" style={{ fontSize: 28, display: 'block', marginBottom: 8 }} />
                  No demands match the current filters
                </td>
              </tr>
            ) : filtered.map(d => (
              <tr key={d.id} className="dc-tr" onClick={() => setSelected(d)}>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span className="dc-id-pill">{d.id}</span>
                    <span
                      className="dc-pri-dot-label"
                      style={{ color: PRIORITY_DOT[d.priority] }}
                    >
                      <span
                        className="dc-pri-dot"
                        style={{ background: PRIORITY_DOT[d.priority] }}
                      />
                      {d.priority}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="dc-title-cell">
                    <div className="dc-title-text">{d.title}</div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <TypeBadge type={d.type} />
                    <span className="dc-category-tag">{d.category}</span>
                  </div>
                </td>
                <td><StatusBadge status={d.status} /></td>
                <td>
                  <div className="dc-dept-cell">
                    <span className="dc-dept-name">{d.department}</span>
                    <span className="dc-div-tag">{d.division}</span>
                  </div>
                </td>
                <td>
                  <div className="dc-person-cell">
                    <div className="dc-mini-avatar">{initials(d.raisedBy)}</div>
                    <span>{d.raisedBy}</span>
                  </div>
                </td>
                <td className="dc-date-cell">{fmtDate(d.submissionDate)}</td>
                <td><ApprovalBadge status={d.approvalStatus} /></td>
                <td onClick={e => e.stopPropagation()}>
                  <a href={d.demandUrl} target="_blank" rel="noreferrer" className="dc-link-btn" title="Open in D2D">
                    <Icon name="bi-box-arrow-up-right" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && <DemandModal demand={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// suppress unused warning from recharts Cell import (available for future use)
void Cell
