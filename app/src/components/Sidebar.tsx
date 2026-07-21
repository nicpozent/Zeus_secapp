import { useState } from 'react'
import { useStore } from '../store/useStore'
import { CAPS, NAV, PERSONAS, PERSON_BY_ROLE } from '../data/constants'
import { mono } from './ui'
import { Avatar } from './ui'
import type { ViewId } from '../types'

const counts: Partial<Record<ViewId, (s: ReturnType<typeof useStore.getState>) => number>> = {
  osint: (s) => s.osint.length,
  threats: (s) => s.threats.length,
  tests: (s) => s.tests.length,
  approvals: (s) => s.jobs.filter((j) => j.stage === 'approval').length,
  findings: (s) => s.findings.length,
  adapters: (s) => s.adapters.length,
  connectors: (s) => s.connectors.length,
  runners: (s) => s.runners.filter((r) => r.state === 'Running' || r.state === 'Sealing evidence').length,
}

export function Sidebar() {
  const view = useStore((s) => s.view)
  const role = useStore((s) => s.role)
  const setView = useStore((s) => s.setView)
  const state = useStore()
  const [profileOpen, setProfileOpen] = useState(false)
  const caps = CAPS[role]
  const person = PERSON_BY_ROLE[role]
  const persona = PERSONAS.find((p) => p.id === role)!

  return (
    <aside
      style={{
        width: 252,
        flexShrink: 0,
        background: 'var(--shell)',
        borderRight: '1px solid var(--line)',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
      }}
    >
      {/* brand lockup */}
      <div
        style={{
          padding: '22px 20px 18px',
          borderBottom: '1px solid var(--line)',
          display: 'flex',
          alignItems: 'center',
          gap: 13,
        }}
      >
        <div style={{ filter: 'drop-shadow(0 6px 14px rgba(46,147,230,.5))', flexShrink: 0 }}>
          <svg viewBox="0 0 100 120" width="40" height="48" role="img" aria-label="Zeus bolt">
            <defs>
              <linearGradient id="zeusBolt" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8fd0ff" />
                <stop offset="0.5" stopColor="#2E93E6" />
                <stop offset="1" stopColor="#1B3B9B" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="60" r="46" fill="none" stroke="rgba(127,188,242,.35)" strokeWidth="2" />
            <polygon
              points="60,6 22,64 46,64 40,114 82,50 56,50"
              fill="url(#zeusBolt)"
              stroke="#bfe0ff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 23,
              letterSpacing: 1,
              lineHeight: 1,
              background: 'linear-gradient(120deg,#8fd0ff,#7f9dff)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            ZEUS
          </div>
          <div
            style={{
              fontSize: 9,
              letterSpacing: 1.5,
              color: 'var(--faint)',
              fontWeight: 600,
              marginTop: 4,
              fontFamily: mono,
            }}
          >
            SECURITY ASSESSMENT
          </div>
        </div>
      </div>

      {/* nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map((grp) => {
          const items = grp.items.filter((it) => caps.views.includes(it.id))
          if (!items.length) return null
          return (
            <div key={grp.group}>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.4,
                  color: 'var(--faint)',
                  fontWeight: 600,
                  padding: '10px 12px 6px',
                  fontFamily: mono,
                }}
              >
                {grp.group}
              </div>
              {items.map((it) => {
                const on = view === it.id
                const n = counts[it.id]?.(state)
                return (
                  <button
                    key={it.id}
                    className="znav"
                    onClick={() => setView(it.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 11,
                      width: '100%',
                      textAlign: 'left',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '9px 12px',
                      borderRadius: 9,
                      background: on ? 'var(--nav-on)' : 'transparent',
                      color: on ? 'var(--text)' : 'var(--muted)',
                      fontSize: 13.5,
                      fontWeight: on ? 600 : 500,
                    }}
                  >
                    <span style={{ width: 20, textAlign: 'center', fontFamily: mono, fontSize: 12, opacity: 0.85 }}>
                      {it.glyph}
                    </span>
                    <span style={{ flex: 1 }}>{it.label}</span>
                    {it.badge === 'live' && (
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 8.5,
                          fontWeight: 700,
                          letterSpacing: 0.6,
                          color: '#fff',
                          background: 'var(--grad-hot)',
                          padding: '2px 6px',
                          borderRadius: 5,
                        }}
                      >
                        LIVE
                      </span>
                    )}
                    {n ? (
                      <span
                        style={{
                          fontFamily: mono,
                          fontSize: 10,
                          fontWeight: 600,
                          color: 'var(--muted)',
                          background: 'var(--chip)',
                          minWidth: 18,
                          textAlign: 'center',
                          padding: '1px 5px',
                          borderRadius: 20,
                        }}
                      >
                        {n}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          )
        })}
      </nav>

      {/* profile switcher */}
      <div style={{ position: 'relative', borderTop: '1px solid var(--line)', padding: 14 }}>
        {profileOpen && (
          <div
            className="zov"
            style={{
              position: 'absolute',
              bottom: 66,
              left: 14,
              right: 14,
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              boxShadow: 'var(--shadow)',
              padding: 8,
              zIndex: 40,
            }}
          >
            <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1.2, color: 'var(--faint)', padding: '6px 8px' }}>
              SWITCH PROFILE
            </div>
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                className="zbtn"
                onClick={() => {
                  useStore.getState().switchRole(p.id)
                  setProfileOpen(false)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: role === p.id ? 'var(--nav-on)' : 'transparent',
                  borderRadius: 9,
                  padding: '8px 8px',
                  cursor: 'pointer',
                  color: 'var(--text)',
                }}
              >
                <Avatar ini={p.ini} size={28} />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--faint)' }}>{p.desc}</div>
                </div>
              </button>
            ))}
          </div>
        )}
        <button
          className="zbtn"
          onClick={() => setProfileOpen((o) => !o)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            width: '100%',
            border: '1px solid var(--line)',
            background: 'var(--panel2)',
            borderRadius: 12,
            padding: '9px 11px',
            cursor: 'pointer',
            color: 'var(--text)',
          }}
        >
          <Avatar ini={person.ini} size={32} />
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{person.name}</div>
            <div style={{ fontSize: 10.5, color: 'var(--faint)' }}>{persona.name}</div>
          </div>
          <span style={{ color: 'var(--faint)', fontFamily: mono }}>⇅</span>
        </button>
      </div>
    </aside>
  )
}
