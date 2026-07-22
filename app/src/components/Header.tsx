import type { CSSProperties } from 'react'
import { useStore } from '../store/useStore'
import { THEME_LABELS } from '../theme/themes'
import { mono } from './ui'

const TENANTS = ['Birgma Group', 'Biltema', 'Netto Marin', 'Rusta']

export function Header() {
  const s = useStore()
  const eng = s.engagements.find((e) => e.id === s.activeEngId)
  const active = eng?.status === 'ACTIVE'
  const unread =
    (s.readNotifs['approval'] ? 0 : s.jobs.filter((j) => j.stage === 'approval').length) +
    (s.readNotifs['dw'] ? 0 : 1) +
    (s.readNotifs['runner'] ? 0 : 1)

  const chip = (bg: string): CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    border: '1px solid var(--line)',
    background: bg,
    borderRadius: 10,
    padding: '7px 12px',
    cursor: 'pointer',
    color: 'var(--text)',
    fontSize: 12.5,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  })

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        padding: '12px 20px',
        borderBottom: '1px solid var(--line)',
        backdropFilter: 'blur(12px)',
        background: 'color-mix(in srgb, var(--shell) 82%, transparent)',
      }}
    >
      {/* engagement switcher */}
      <div style={{ position: 'relative' }}>
        <button className="zbtn" style={chip('var(--panel2)')} onClick={s.toggleEngMenu}>
          <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{eng?.id}</span>
          <span style={{ color: 'var(--faint)' }}>·</span>
          <span style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {eng?.title.split('—')[0].trim()}
          </span>
          <span style={{ color: 'var(--faint)' }}>▾</span>
        </button>
        {s.engMenu && (
          <div
            className="zov"
            style={{
              position: 'absolute',
              top: 44,
              left: 0,
              minWidth: 300,
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              boxShadow: 'var(--shadow)',
              padding: 8,
              zIndex: 40,
            }}
          >
            <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1.2, color: 'var(--faint)', padding: '6px 8px' }}>
              SWITCH ENGAGEMENT
            </div>
            {s.engagements.filter((e) => !e.archived).map((e) => (
              <button
                key={e.id}
                className="zbtn"
                onClick={() => s.switchEng(e.id)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: e.id === s.activeEngId ? 'var(--nav-on)' : 'transparent',
                  borderRadius: 9,
                  padding: '8px 10px',
                  cursor: 'pointer',
                  color: 'var(--text)',
                }}
              >
                <div style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--faint)' }}>
                  {e.id} · {e.status}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{e.title.split('—')[0].trim()}</div>
              </button>
            ))}
            <button
              className="zbtn"
              onClick={s.openNewEng}
              style={{ display: 'block', width: '100%', textAlign: 'left', border: '1px dashed var(--line)', background: 'transparent', borderRadius: 9, padding: '9px 10px', cursor: 'pointer', color: 'var(--brandA)', marginTop: 6, fontSize: 12.5, fontWeight: 600 }}
            >
              + Register new engagement
            </button>
            <button
              className="zbtn"
              onClick={() => {
                s.setView('engagements')
                s.toggleEngMenu()
              }}
              style={{ display: 'block', width: '100%', textAlign: 'left', border: 'none', background: 'transparent', borderRadius: 9, padding: '8px 10px', cursor: 'pointer', color: 'var(--muted)', fontSize: 12 }}
            >
              Manage engagements →
            </button>
          </div>
        )}
      </div>

      {/* tenant */}
      <div style={{ position: 'relative' }}>
        <button className="zbtn" style={chip('var(--chip)')} onClick={s.toggleTenantMenu}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--viol)' }} />
          {s.tenant}
          <span style={{ color: 'var(--faint)' }}>▾</span>
        </button>
        {s.tenantMenu && (
          <div
            className="zov"
            style={{
              position: 'absolute',
              top: 44,
              left: 0,
              minWidth: 180,
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              boxShadow: 'var(--shadow)',
              padding: 8,
              zIndex: 40,
            }}
          >
            {TENANTS.map((t) => (
              <button
                key={t}
                className="zbtn"
                onClick={() => s.setTenant(t)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: t === s.tenant ? 'var(--nav-on)' : 'transparent',
                  borderRadius: 9,
                  padding: '8px 10px',
                  cursor: 'pointer',
                  color: 'var(--text)',
                  fontSize: 12.5,
                }}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* search / cmd-k */}
      <button className="zbtn" title="Search (⌘K)" style={{ ...chip('var(--chip)'), padding: '7px 11px' }} onClick={s.toggleSearch}>
        ⌕
      </button>

      {/* copilot */}
      <button className="zbtn" style={{ ...chip('var(--chip)'), color: 'var(--brandA)' }} onClick={s.toggleCopilot}>
        ✦ Copilot
      </button>

      <div style={{ flex: 1 }} />

      {/* status */}
      <div style={{ ...chip('var(--chip)'), cursor: 'default' }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: active ? 'var(--ok)' : 'var(--warn)',
            animation: 'zpulse 1.4s infinite',
          }}
        />
        <span style={{ fontFamily: mono, fontSize: 11, letterSpacing: 0.6 }}>{eng?.status}</span>
      </div>

      {/* clock */}
      <div style={{ ...chip('var(--chip)'), cursor: 'default', fontFamily: mono, fontSize: 12 }}>{s.clock}</div>

      {/* notifications */}
      <div style={{ position: 'relative' }}>
        <button className="zbtn" style={{ ...chip('var(--chip)'), padding: '7px 11px', position: 'relative' }} onClick={s.toggleNotif}>
          🔔
          {unread > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -5,
                right: -5,
                background: 'var(--grad-hot)',
                color: '#fff',
                fontFamily: mono,
                fontSize: 9,
                fontWeight: 700,
                borderRadius: 20,
                minWidth: 16,
                height: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {unread}
            </span>
          )}
        </button>
        {s.notifMenu && (
          <div
            className="zov"
            style={{
              position: 'absolute',
              top: 44,
              right: 0,
              width: 320,
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 12,
              boxShadow: 'var(--shadow)',
              padding: 10,
              zIndex: 40,
            }}
          >
            <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1.2, color: 'var(--faint)', padding: '4px 6px 8px' }}>
              NOTIFICATIONS
            </div>
            <NotifRow
              onClick={() => s.readNotif('approval', 'approvals')}
              title="AI-2043 awaiting four-eyes approval"
              sub="Exploit-validation · sqlmap · hold at approval"
              color="var(--accent)"
            />
            <NotifRow
              onClick={() => s.readNotif('dw', 'osint')}
              title="Dark-web monitor: 3 new hits"
              sub="Leaked passwords / combolists · high"
              color="var(--warn)"
            />
            <NotifRow
              onClick={() => s.readNotif('runner', 'runners')}
              title="runner-e4f2 running · nuclei"
              sub="staging.shop.biltema.com · external egress"
              color="var(--ok)"
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
              <button className="zbtn" onClick={s.markAllRead} style={{ flex: 1, border: '1px solid var(--line)', background: 'var(--chip)', borderRadius: 8, padding: '7px', cursor: 'pointer', color: 'var(--muted)', fontSize: 11.5 }}>
                Mark all read
              </button>
              <button className="zbtn" onClick={s.sendTeams} style={{ flex: 1, border: '1px solid var(--line)', background: 'var(--chip)', borderRadius: 8, padding: '7px', cursor: 'pointer', color: 'var(--brandA)', fontSize: 11.5 }}>
                Send to Teams
              </button>
            </div>
          </div>
        )}
      </div>

      {/* theme segmented control */}
      <div style={{ display: 'flex', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
        {THEME_LABELS.map((t) => {
          const on = s.theme === t.id
          return (
            <button
              key={t.id}
              className="zbtn"
              onClick={() => s.setTheme(t.id)}
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: '7px 12px',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: on ? 'var(--grad)' : 'transparent',
                color: on ? '#fff' : 'var(--muted)',
              }}
            >
              <span style={{ fontFamily: mono, fontSize: 11 }}>{t.glyph}</span>
              {t.label}
            </button>
          )
        })}
      </div>

      {/* kill-switch */}
      <button
        className="zbtn"
        onClick={s.killAll}
        style={{
          border: 'none',
          borderRadius: 10,
          padding: '7px 13px',
          cursor: 'pointer',
          background: 'var(--grad-hot)',
          color: '#fff',
          fontSize: 12.5,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
        }}
      >
        ◼ Kill-switch
      </button>
    </header>
  )
}

function NotifRow({
  title,
  sub,
  color,
  onClick,
}: {
  title: string
  sub: string
  color: string
  onClick: () => void
}) {
  return (
    <button
      className="zbtn"
      onClick={onClick}
      style={{
        display: 'flex',
        gap: 10,
        width: '100%',
        textAlign: 'left',
        border: 'none',
        background: 'transparent',
        borderRadius: 9,
        padding: '9px 8px',
        cursor: 'pointer',
        color: 'var(--text)',
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, marginTop: 5, flexShrink: 0 }} />
      <div>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11, color: 'var(--faint)' }}>{sub}</div>
      </div>
    </button>
  )
}
