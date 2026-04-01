import { useState } from 'react'
import { AI_TOOLS } from './data'
import Icon from '../../components/Icon'

export default function AIToolsTab() {
  const [selected, setSelected] = useState<string | null>(null)

  const totalUsers = AI_TOOLS.reduce((s, t) => s + t.users, 0)
  const topTool    = [...AI_TOOLS].sort((a, b) => b.users - a.users)[0]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Summary */}
      <div className="ps-stat-row">
        {[
          { label: 'AI Tools Deployed',     value: AI_TOOLS.length, icon: 'bi-cpu-fill',          bg: 'rgba(0,51,102,0.08)',   color: '#003366' },
          { label: 'Total Tool Usage',       value: totalUsers,      icon: 'bi-people-fill',        bg: 'rgba(22,163,74,0.1)',   color: '#16a34a' },
          { label: 'Most Used Tool',         value: topTool.name,    icon: 'bi-trophy-fill',        bg: 'rgba(245,166,35,0.12)', color: '#b07d10' },
          { label: 'Divisions Covered',      value: 8,               icon: 'bi-building',           bg: 'rgba(37,99,235,0.1)',   color: '#2563eb' },
        ].map(s => (
          <div className="ps-stat-mini" key={s.label}>
            <div className="ps-stat-mini-icon" style={{ background: s.bg, color: s.color }}>
              <Icon name={s.icon} />
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div className="ps-stat-mini-val" style={{ color: s.color, fontSize: typeof s.value === 'string' ? 13 : undefined, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.value}</div>
              <div className="ps-stat-mini-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tools grid */}
      <div className="ps-tools-grid">
        {AI_TOOLS.map(tool => {
          const isSelected = selected === tool.name
          const pct = Math.round((tool.users / AI_TOOLS[0].users) * 100)
          return (
            <div
              key={tool.name}
              className="ps-tool-card"
              style={{
                border: isSelected ? `2px solid ${tool.color}` : '1px solid #e5e7eb',
                cursor: 'pointer',
              }}
              onClick={() => setSelected(isSelected ? null : tool.name)}
            >
              {/* Top row: icon + user count */}
              <div className="ps-tool-card-top">
                <div className="ps-tool-icon" style={{ background: `${tool.color}15`, color: tool.color }}>
                  <Icon name={tool.icon} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="ps-tool-users">{tool.users.toLocaleString()}</div>
                  <div className="ps-tool-users-lbl">users</div>
                </div>
              </div>

              {/* Name */}
              <div className="ps-tool-name">{tool.name}</div>

              {/* Description */}
              <div className="ps-tool-desc">{tool.description}</div>

              {/* Usage bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9ca3af', marginBottom: 4 }}>
                  <span>Usage share</span>
                  <span style={{ fontWeight: 600, color: tool.color }}>{pct}%</span>
                </div>
                <div style={{ height: 5, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: tool.color, borderRadius: 4, transition: 'width 0.4s ease' }} />
                </div>
              </div>

              {/* Department tags */}
              <div className="ps-tool-dept-tags">
                {tool.departments.map(d => (
                  <span key={d} className="ps-tool-dept-tag">{d}</span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Detail panel when selected */}
      {selected && (() => {
        const tool = AI_TOOLS.find(t => t.name === selected)!
        return (
          <div style={{
            background: '#fff', borderRadius: 14, padding: 24,
            border: `2px solid ${tool.color}30`,
            boxShadow: `0 4px 20px ${tool.color}15`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: `${tool.color}15`, color: tool.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
              }}>
                <Icon name={tool.icon} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#111827' }}>{tool.name}</div>
                <div style={{ fontSize: 13, color: '#6b7280' }}>{tool.description}</div>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 18 }}
              >
                <Icon name="bi-x-circle" />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
              <div style={{ padding: '12px 16px', background: '#f8fafc', borderRadius: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 22, color: tool.color }}>{tool.users.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Active users</div>
              </div>
              <div style={{ padding: '12px 16px', background: '#f8fafc', borderRadius: 10 }}>
                <div style={{ fontWeight: 700, fontSize: 22, color: tool.color }}>{tool.departments.length}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>Departments</div>
              </div>
              {tool.departments.map(d => (
                <div key={d} style={{ padding: '12px 16px', background: `${tool.color}08`, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="bi-building" style={{ color: tool.color }} />
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
