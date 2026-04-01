import { useState, type ReactNode } from 'react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
} from 'recharts'
import '../executive-summary.css'
import Icon from '../components/Icon'

// ─── Types ───────────────────────────────────────────────────────────────────

type DateRange = 'month' | 'quarter' | 'year'

// ─── Static Data ─────────────────────────────────────────────────────────────

const PROGRAM_DATA: Record<DateRange, { category: string; count: number; color: string }[]> = {
  month: [
    { category: 'Events',       count: 4,  color: '#007560' },
    { category: 'Trainings',    count: 9,  color: '#ca8a04' },
    { category: 'Technologies', count: 3,  color: '#004937' },
    { category: 'Initiatives',  count: 2,  color: '#007560' },
  ],
  quarter: [
    { category: 'Events',       count: 11, color: '#007560' },
    { category: 'Trainings',    count: 28, color: '#ca8a04' },
    { category: 'Technologies', count: 9,  color: '#004937' },
    { category: 'Initiatives',  count: 6,  color: '#007560' },
  ],
  year: [
    { category: 'Events',       count: 38, color: '#007560' },
    { category: 'Trainings',    count: 94, color: '#ca8a04' },
    { category: 'Technologies', count: 22, color: '#004937' },
    { category: 'Initiatives',  count: 18, color: '#007560' },
  ],
}

const ROI_TREND = [
  { month: 'Oct', savings: 480, hours: 3200 },
  { month: 'Nov', savings: 620, hours: 3900 },
  { month: 'Dec', savings: 710, hours: 4400 },
  { month: 'Jan', savings: 890, hours: 5100 },
  { month: 'Feb', savings: 1050, hours: 6200 },
  { month: 'Mar', savings: 1240, hours: 7400 },
]

const RISK_CATEGORIES = [
  { label: 'Data Privacy & Compliance', count: 2, level: 'high',   color: '#dc2626' },
  { label: 'Model Bias & Fairness',     count: 3, level: 'medium', color: '#ca8a04' },
  { label: 'Operational Reliability',  count: 1, level: 'medium', color: '#ca8a04' },
  { label: 'Cybersecurity Exposure',   count: 1, level: 'low',    color: '#007560' },
  { label: 'Vendor & Third-Party',      count: 2, level: 'low',    color: '#007560' },
]

const SKILL_DOMAINS = [
  { domain: 'AI / ML Fundamentals',  pct: 78, trained: 922,  target: 1180 },
  { domain: 'Prompt Engineering',    pct: 61, trained: 720,  target: 1180 },
  { domain: 'Data Literacy',         pct: 84, trained: 992,  target: 1180 },
  { domain: 'AI Ethics & Governance',pct: 55, trained: 649,  target: 1180 },
  { domain: 'MLOps & Deployment',    pct: 38, trained: 449,  target: 1180 },
  { domain: 'NLP & Computer Vision', pct: 29, trained: 342,  target: 1180 },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function CircularProgress({ value, size = 72 }: { value: number; size?: number }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={6} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke="#ca8a04" strokeWidth={6}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
      <text
        x={size / 2} y={size / 2}
        textAnchor="middle" dominantBaseline="middle"
        fill="#1c1c1e" fontSize={size * 0.22} fontWeight={700}
        style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px` }}
      >
        {value}%
      </text>
    </svg>
  )
}

interface KpiCardProps {
  icon: string | ReactNode
  label: string
  value: string | number
  sub: string
  adoptionPct?: number
  accent?: boolean
}
function KpiCard({ icon, label, value, sub, adoptionPct, accent }: KpiCardProps) {
  return (
    <div className={`es-kpi-card${accent ? ' es-kpi-card--accent' : ''}`}>
      <div className="es-kpi-top">
        <div className="es-kpi-icon-wrap">
          {typeof icon === 'string' ? <Icon name={icon} /> : icon}
        </div>
      </div>
      <div className="es-kpi-body">
        {adoptionPct !== undefined ? (
          <div className="es-kpi-circular"><CircularProgress value={adoptionPct} size={80} /></div>
        ) : (
          <div className="es-kpi-value">{value}</div>
        )}
        <div className="es-kpi-label">{label}</div>
        <div className="es-kpi-sub">{sub}</div>
      </div>
    </div>
  )
}

function CustomBarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; fill: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="es-chart-tooltip">
      <div className="es-chart-tooltip-label">{label}</div>
      <div className="es-chart-tooltip-value">
        <span style={{ color: payload[0].fill }}>■</span> {payload[0].value} programs
      </div>
    </div>
  )
}

function CustomAreaTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="es-chart-tooltip">
      <div className="es-chart-tooltip-label">{label}</div>
      {payload.map(p => (
        <div key={p.name} className="es-chart-tooltip-value" style={{ marginTop: 2 }}>
          <span style={{ color: p.color }}>■</span>{' '}
          {p.name === 'savings' ? `AED ${p.value}K saved` : `${p.value.toLocaleString()} hrs`}
        </div>
      ))}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ExecutiveSummary() {
  const [dateRange, setDateRange] = useState<DateRange>('quarter')

  const programData  = PROGRAM_DATA[dateRange]
  const totalPrograms = programData.reduce((s, d) => s + d.count, 0)

  return (
    <div className="es-root">

      {/* ── Section 1: KPI Cards ─────────────────────────────────────── */}
      <div className="es-section-header">
        <h2 className="es-section-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ca8a04" viewBox="0 0 16 16">
            <path d="M8 4a.5.5 0 0 1 .5.5V6a.5.5 0 0 1-1 0V4.5A.5.5 0 0 1 8 4M3.732 5.732a.5.5 0 0 1 .707 0l.915.914a.5.5 0 1 1-.708.708l-.914-.915a.5.5 0 0 1 0-.707M2 10a.5.5 0 0 1 .5-.5h1.586a.5.5 0 0 1 0 1H2.5A.5.5 0 0 1 2 10m9.5 0a.5.5 0 0 1 .5-.5h1.5a.5.5 0 0 1 0 1H12a.5.5 0 0 1-.5-.5m.754-4.246a.39.39 0 0 0-.527-.02L7.547 9.31a.91.91 0 1 0 1.302 1.258l3.434-4.297a.39.39 0 0 0-.029-.518z"/>
            <path fillRule="evenodd" d="M0 10a8 8 0 1 1 15.547 2.661c-.442 1.253-1.845 1.602-2.932 1.25C11.309 13.488 9.475 13 8 13c-1.474 0-3.31.488-4.615.911-1.087.352-2.49.003-2.932-1.25A8 8 0 0 1 0 10m8-7a7 7 0 0 0-6.603 9.329c.203.575.923.876 1.68.63C4.397 12.533 6.358 12 8 12s3.604.532 4.923.96c.757.245 1.477-.056 1.68-.631A7 7 0 0 0 8 3"/>
          </svg> Key Performance Indicators
        </h2>
        <span className="es-section-sub">Q1 2026 · Updated 20 Mar 2026</span>
      </div>

      <div className="es-kpi-grid">
        <KpiCard
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M6.5 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
            <path d="M5.5.5a.5.5 0 0 0-1 0V2A2.5 2.5 0 0 0 2 4.5H.5a.5.5 0 0 0 0 1H2v1H.5a.5.5 0 0 0 0 1H2v1H.5a.5.5 0 0 0 0 1H2v1H.5a.5.5 0 0 0 0 1H2A2.5 2.5 0 0 0 4.5 14v1.5a.5.5 0 0 0 1 0V14h1v1.5a.5.5 0 0 0 1 0V14h1v1.5a.5.5 0 0 0 1 0V14h1v1.5a.5.5 0 0 0 1 0V14a2.5 2.5 0 0 0 2.5-2.5h1.5a.5.5 0 0 0 0-1H14v-1h1.5a.5.5 0 0 0 0-1H14v-1h1.5a.5.5 0 0 0 0-1H14v-1h1.5a.5.5 0 0 0 0-1H14A2.5 2.5 0 0 0 11.5 2V.5a.5.5 0 0 0-1 0V2h-1V.5a.5.5 0 0 0-1 0V2h-1V.5a.5.5 0 0 0-1 0V2h-1zm1 4.5h3A1.5 1.5 0 0 1 11 6.5v3A1.5 1.5 0 0 1 9.5 11h-3A1.5 1.5 0 0 1 5 9.5v-3A1.5 1.5 0 0 1 6.5 5"/>
          </svg>}
          label="Total AI Initiatives"
          value="47"
          sub="+6 from last quarter"
          accent
        />
        <KpiCard
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5"/>
          </svg>}
          label="AI Adoption Rate"
          value="64%"
          adoptionPct={64}
          sub="Across all divisions"
        />
        <KpiCard
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M2.5 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm5 2h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1m-5 1a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zm9-1h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1"/>
          </svg>}
          label="Active AI Projects"
          value="31"
          sub="7 new this quarter"
        />
        <KpiCard
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M8.211 2.047a.5.5 0 0 0-.422 0l-7.5 3.5a.5.5 0 0 0 .025.917l7.5 3a.5.5 0 0 0 .372 0L14 7.14V13a1 1 0 0 0-1 1v2h3v-2a1 1 0 0 0-1-1V6.739l.686-.275a.5.5 0 0 0 .025-.917z"/>
            <path d="M4.176 9.032a.5.5 0 0 0-.656.327l-.5 1.7a.5.5 0 0 0 .294.605l4.5 1.8a.5.5 0 0 0 .372 0l4.5-1.8a.5.5 0 0 0 .294-.605l-.5-1.7a.5.5 0 0 0-.656-.327L8 10.466z"/>
          </svg>}
          label="People Trained in AI"
          value="1,182"
          sub="Target: 1,500 by Q2"
        />
      </div>

      {/* ── Section 2: Impact Analysis ────────────────────────────────── */}
      <div className="es-section-header" style={{ marginTop: 36 }}>
        <h2 className="es-section-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ca8a04" viewBox="0 0 16 16">
            <path d="M1 11a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm5-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm5-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1z"/>
          </svg> Impact Analysis
        </h2>
        <span className="es-section-sub">Business value delivered · Oct 2025 – Mar 2026</span>
      </div>

      {/* Impact metric cards */}
      <div className="es-impact-cards">
        <div className="es-impact-card es-impact-card--green">
          <div className="es-impact-card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M1 2a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1h.5A1.5 1.5 0 0 1 16 4.5v7a1.5 1.5 0 0 1-1.5 1.5H14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1zm1 10.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V2.5a.5.5 0 0 0-.5-.5h-10a.5.5 0 0 0-.5.5zM14 4v9h.5a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5z"/>
              <path d="M5 8a2 2 0 1 0 4 0 2 2 0 0 0-4 0m2-1a1 1 0 1 1 0 2 1 1 0 0 1 0-2M3 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0m7 0a.5.5 0 1 1 1 0 .5.5 0 0 1-1 0M3 9.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0m7 0a.5.5 0 1 1 1 0 .5.5 0 0 1-1 0"/>
            </svg>
          </div>
          <div className="es-impact-card-body">
            <div className="es-impact-card-value">AED 4.2M</div>
            <div className="es-impact-card-label">Cost Savings Realized</div>
            <div className="es-impact-card-sub">+38% vs same period last year</div>
          </div>
        </div>

        <div className="es-impact-card es-impact-card--blue">
          <div className="es-impact-card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z"/>
              <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0"/>
            </svg>
          </div>
          <div className="es-impact-card-body">
            <div className="es-impact-card-value">28,400</div>
            <div className="es-impact-card-label">Process Hours Automated</div>
            <div className="es-impact-card-sub">Equivalent to 14.2 FTEs</div>
          </div>
        </div>

        <div className="es-impact-card es-impact-card--amber">
          <div className="es-impact-card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"/>
            </svg>
          </div>
          <div className="es-impact-card-body">
            <div className="es-impact-card-value">+34%</div>
            <div className="es-impact-card-label">Operational Efficiency Gain</div>
            <div className="es-impact-card-sub">Across automated workflows</div>
          </div>
        </div>

        <div className="es-impact-card es-impact-card--purple">
          <div className="es-impact-card-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
              <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05"/>
            </svg>
          </div>
          <div className="es-impact-card-body">
            <div className="es-impact-card-value">−62%</div>
            <div className="es-impact-card-label">Error Rate Reduction</div>
            <div className="es-impact-card-sub">In AI-assisted processes</div>
          </div>
        </div>
      </div>

      {/* ROI Trend Chart */}
      <div className="es-impact-chart-card">
        <div className="es-chart-card-header">
          <span className="es-chart-card-title">Monthly ROI Trend — Cost Savings (AED '000) & Hours Saved</span>
          <span className="es-chart-total-badge">6-month view</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={ROI_TREND} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="gradSavings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#007560" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#007560" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradHours" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ca8a04" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ca8a04" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8e5de" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomAreaTooltip />} />
            <Area type="monotone" dataKey="savings" name="savings" stroke="#007560" strokeWidth={2.5} fill="url(#gradSavings)" dot={{ r: 4, fill: '#007560', strokeWidth: 0 }} activeDot={{ r: 6 }} />
            <Area type="monotone" dataKey="hours"   name="hours"   stroke="#ca8a04" strokeWidth={2}   fill="url(#gradHours)"   dot={{ r: 3, fill: '#ca8a04', strokeWidth: 0 }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="es-impact-legend">
          <span className="es-impact-legend-item"><span style={{ background: '#007560' }} />Cost Savings (AED K)</span>
          <span className="es-impact-legend-item"><span style={{ background: '#ca8a04' }} />Process Hours Saved</span>
        </div>
      </div>

      {/* ── Section 3: AI Risk & Governance ──────────────────────────── */}
      <div className="es-section-header" style={{ marginTop: 36 }}>
        <h2 className="es-section-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ca8a04" viewBox="0 0 16 16">
            <path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56"/>
            <path d="M7.001 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0M7.1 4.995a.905.905 0 1 1 1.8 0l-.35 3.507a.553.553 0 0 1-1.1 0z"/>
          </svg> AI Risk &amp; Governance
        </h2>
        <span className="es-section-sub">Governance health · Q1 2026</span>
      </div>

      <div className="es-risk-row">
        {/* Risk stat cards */}
        <div className="es-risk-stats">
          <div className="es-risk-stat-card es-risk-stat--red">
            <div className="es-risk-stat-value">9</div>
            <div className="es-risk-stat-label">Open Risk Items</div>
            <div className="es-risk-stat-sub">2 high · 4 medium · 3 low</div>
          </div>
          <div className="es-risk-stat-card es-risk-stat--green">
            <div className="es-risk-stat-value">94%</div>
            <div className="es-risk-stat-label">AI Compliance Score</div>
            <div className="es-risk-stat-sub">Policies & regulations</div>
          </div>
          <div className="es-risk-stat-card es-risk-stat--amber">
            <div className="es-risk-stat-value">3</div>
            <div className="es-risk-stat-label">Active AI Incidents</div>
            <div className="es-risk-stat-sub">12 resolved this quarter</div>
          </div>
          <div className="es-risk-stat-card es-risk-stat--blue">
            <div className="es-risk-stat-value">88%</div>
            <div className="es-risk-stat-label">Model Audit Coverage</div>
            <div className="es-risk-stat-sub">22 of 25 models audited</div>
          </div>
        </div>

        {/* Risk breakdown */}
        <div className="es-risk-breakdown">
          <div className="es-risk-breakdown-title">Risk by Category</div>
          {RISK_CATEGORIES.map(r => (
            <div className="es-risk-row-item" key={r.label}>
              <div className="es-risk-row-label">{r.label}</div>
              <div className="es-risk-row-right">
                <span
                  className="es-risk-level-badge"
                  style={{
                    background: `${r.color}18`,
                    color: r.color,
                    border: `1px solid ${r.color}33`,
                  }}
                >
                  {r.level}
                </span>
                <span className="es-risk-count">{r.count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Section 4: AI Workforce Readiness ────────────────────────── */}
      <div className="es-section-header" style={{ marginTop: 36 }}>
        <h2 className="es-section-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#ca8a04" viewBox="0 0 16 16">
            <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
          </svg> AI Workforce Readiness
        </h2>
        <span className="es-section-sub">Training &amp; skill progress · Target Q2 2026</span>
      </div>

      <div className="es-workforce-row">
        {/* Summary metrics */}
        <div className="es-workforce-metrics">
          <div className="es-wf-metric">
            <div className="es-wf-metric-value" style={{ color: '#007560' }}>1,182</div>
            <div className="es-wf-metric-label">Employees Trained</div>
            <div className="es-wf-metric-sub">of 1,500 target</div>
            <div className="es-wf-bar-bg">
              <div className="es-wf-bar-fill" style={{ width: '78.8%', background: '#007560' }} />
            </div>
            <div className="es-wf-bar-pct">78.8%</div>
          </div>
          <div className="es-wf-metric">
            <div className="es-wf-metric-value" style={{ color: '#0891b2' }}>89</div>
            <div className="es-wf-metric-label">Certified AI Practitioners</div>
            <div className="es-wf-metric-sub">+23 this quarter</div>
            <div className="es-wf-bar-bg">
              <div className="es-wf-bar-fill" style={{ width: '59%', background: '#0891b2' }} />
            </div>
            <div className="es-wf-bar-pct">59% of goal</div>
          </div>
          <div className="es-wf-metric">
            <div className="es-wf-metric-value" style={{ color: '#ca8a04' }}>6</div>
            <div className="es-wf-metric-label">Active Learning Paths</div>
            <div className="es-wf-metric-sub">420 in progress</div>
            <div className="es-wf-bar-bg">
              <div className="es-wf-bar-fill" style={{ width: '100%', background: '#ca8a04' }} />
            </div>
            <div className="es-wf-bar-pct">All paths live</div>
          </div>
          <div className="es-wf-metric">
            <div className="es-wf-metric-value" style={{ color: '#7c3aed' }}>4.1<span style={{ fontSize: 14 }}>/5</span></div>
            <div className="es-wf-metric-label">Avg Assessment Score</div>
            <div className="es-wf-metric-sub">Across all modules</div>
            <div className="es-wf-bar-bg">
              <div className="es-wf-bar-fill" style={{ width: '82%', background: '#7c3aed' }} />
            </div>
            <div className="es-wf-bar-pct">82%</div>
          </div>
        </div>

        {/* Skill domain breakdown */}
        <div className="es-skill-domains">
          <div className="es-skill-domains-title">Skill Domain Completion</div>
          {SKILL_DOMAINS.map(s => (
            <div className="es-skill-item" key={s.domain}>
              <div className="es-skill-item-header">
                <span className="es-skill-name">{s.domain}</span>
                <span className="es-skill-stats">{s.trained.toLocaleString()} trained · <strong style={{ color: s.pct >= 70 ? '#007560' : s.pct >= 50 ? '#ca8a04' : '#dc2626' }}>{s.pct}%</strong></span>
              </div>
              <div className="es-skill-bar-bg">
                <div
                  className="es-skill-bar-fill"
                  style={{
                    width: `${s.pct}%`,
                    background: s.pct >= 70 ? '#007560' : s.pct >= 50 ? '#ca8a04' : '#dc2626',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Section 5: AI Programs Overview ──────────────────────────── */}
      <div className="es-section-header" style={{ marginTop: 36 }}>
        <h2 className="es-section-title">
          <Icon name="bi-bar-chart-line" /> AI Programs Overview
        </h2>
        <div className="es-date-filter">
          {(['month', 'quarter', 'year'] as DateRange[]).map((r) => (
            <button
              key={r}
              className={`es-filter-btn${dateRange === r ? ' active' : ''}`}
              onClick={() => setDateRange(r)}
            >
              {r === 'month' ? 'This Month' : r === 'quarter' ? 'This Quarter' : 'This Year'}
            </button>
          ))}
        </div>
      </div>

      <div className="es-programs-grid">
        <div className="es-chart-card">
          <div className="es-chart-card-header">
            <span className="es-chart-card-title">Programs by Category</span>
            <span className="es-chart-total-badge">{totalPrograms} total</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={programData}
              margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
              barSize={44}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e5de" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 13, fill: '#6b7280', fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0,117,96,0.04)' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {programData.map((entry) => (
                  <Cell key={entry.category} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="es-program-tiles">
          {programData.map((item) => {
            const icons: Record<string, string> = {
              Events: 'bi-calendar-event-fill',
              Trainings: 'bi-book-fill',
              Technologies: 'bi-cpu-fill',
              Initiatives: 'bi-lightbulb-fill',
            }
            return (
              <div className="es-program-tile" key={item.category}>
                <div className="es-program-tile-icon" style={{ background: `${item.color}15`, color: item.color }}>
                  <Icon name={icons[item.category]} />
                </div>
                <div className="es-program-tile-body">
                  <div className="es-program-tile-value" style={{ color: item.color }}>{item.count}</div>
                  <div className="es-program-tile-label">{item.category}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
