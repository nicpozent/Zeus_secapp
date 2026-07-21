import type { CSSProperties } from 'react'
import { useStore } from '../store/useStore'
import { STAGE_META, STAGE_ORDER } from '../data/constants'
import { TEAM } from '../data/seed'
import { Avatar, Btn, Card, Chip, H1, Label, mono, Pill } from '../components/ui'
import type { Finding } from '../types'

const SEV_COLOR: Record<string, string> = {
  Critical: '#ff3d6e',
  High: '#ff7a45',
  Medium: '#ffb020',
  Low: '#2E93E6',
}

function Editable({ value, onCommit, style }: { value: string; onCommit: (v: string) => void; style?: CSSProperties }) {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onCommit(e.currentTarget.innerText.trim())}
      style={style}
    >
      {value}
    </span>
  )
}

export function Overview() {
  const s = useStore()
  const eng = s.engagements.find((e) => e.id === s.activeEngId)
  if (!eng) return null
  const inEng = (id?: string) => (id || 'ENG-2026-014') === s.activeEngId
  const findings = s.findings.filter((f) => inEng(f.engId))
  const engJobs = s.jobs.filter((j) => inEng(j.engId))
  const bySev = (sev: string) => findings.filter((f) => f.sev === sev).length
  const total = findings.length
  const validated = findings.filter((f) => f.state === 'Validated').length
  const pendingApproval = engJobs.filter((j) => j.stage === 'approval')
  const stageCount = (st: string) => engJobs.filter((j) => j.stage === st).length

  const phases = [
    { name: 'Scoping / RoE', pct: 100, tag: 'Complete', color: 'var(--ok)' },
    { name: 'OSINT', pct: 100, tag: 'Complete', color: 'var(--ok)' },
    { name: 'Threat model', pct: 100, tag: 'Complete', color: 'var(--ok)' },
    { name: 'Testing', pct: 52, tag: 'Active', color: 'var(--brandA)' },
    { name: 'Reporting', pct: 18, tag: 'Draft', color: 'var(--warn)' },
  ]

  // donut for findings roll-up
  const donutSegments = (['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => ({ sev, n: bySev(sev), color: SEV_COLOR[sev] }))
  const donutTotal = donutSegments.reduce((a, b) => a + b.n, 0) || 1
  let acc = 0
  const gradient = donutSegments
    .map((seg) => {
      const from = (acc / donutTotal) * 360
      acc += seg.n
      const to = (acc / donutTotal) * 360
      return `${seg.color} ${from}deg ${to}deg`
    })
    .join(', ')

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      {/* head + hero toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Label style={{ color: 'var(--brandA)' }}>— ENGAGEMENT OVERVIEW</Label>
          <H1>
            <Editable value={eng.title} onCommit={(v) => s.setActiveEng('title', v)} />
          </H1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {s.role !== 'stakeholder' && (
            <Btn variant="primary" onClick={s.openNewEng}>
              + New engagement
            </Btn>
          )}
          <div style={{ display: 'flex', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
            {(['a', 'b'] as const).map((h) => (
              <button
                key={h}
                className="zbtn"
                onClick={() => s.setHero(h)}
                style={{
                  border: 'none',
                  cursor: 'pointer',
                  padding: '9px 15px',
                  fontSize: 12.5,
                  fontWeight: 600,
                  background: s.hero === h ? 'var(--grad)' : 'transparent',
                  color: s.hero === h ? '#fff' : 'var(--muted)',
                }}
              >
                {h === 'a' ? 'Command grid' : 'Briefing'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* authorisation banner when SCOPING */}
      {!eng.authorised && (
        <Card style={{ marginTop: 18, border: '1px solid color-mix(in srgb, var(--warn) 45%, var(--line))', background: 'color-mix(in srgb, var(--warn) 8%, var(--panel))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <Label style={{ color: 'var(--warn)' }}>⚠ SCOPING · NOT YET AUTHORISED</Label>
              <div style={{ fontSize: 14, marginTop: 8, color: 'var(--text)' }}>
                All active testing is <b>fail-closed</b> until the written authorisation letter is signed. {eng.authRef}
              </div>
            </div>
            <Btn variant="hot" onClick={s.authoriseEng}>
              ✍ Authorise engagement
            </Btn>
          </div>
        </Card>
      )}

      {eng.fresh && (
        <Card style={{ marginTop: 18, border: '1px dashed color-mix(in srgb, var(--brandA) 45%, var(--line))' }}>
          <Label style={{ color: 'var(--brandA)' }}>✦ GET STARTED</Label>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8 }}>This engagement is empty.</div>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8, lineHeight: 1.55, maxWidth: 680 }}>
            Sign the authorisation letter to unlock active testing, confirm the scope allow-list, then propose the first
            ActionIntent in the Assessment Console. Cohere has already drafted a passive host-enumeration intent to begin.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            {!eng.authorised && (
              <Btn variant="hot" onClick={s.authoriseEng}>
                ✍ Authorise engagement
              </Btn>
            )}
            <Btn variant="primary" onClick={() => s.setView('console')}>
              Open Assessment Console →
            </Btn>
            <Btn onClick={() => s.setView('osint')}>Run OSINT</Btn>
          </div>
        </Card>
      )}

      {s.hero === 'b' && <Briefing />}

      {s.hero === 'a' && (
      <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: 16 }}>
        {/* left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* RoE card */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label>AUTHORISED SCOPE · RULES OF ENGAGEMENT</Label>
              <Pill color={eng.status === 'ACTIVE' ? 'var(--ok)' : 'var(--warn)'}>◆ {eng.status}</Pill>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8, fontFamily: mono }}>
              <Editable value={eng.target} onCommit={(v) => s.setActiveEng('target', v)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
              {Object.entries(eng.roe).map(([k, v]) => (
                <div key={k} style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px' }}>
                  <Label>{k}</Label>
                  <div style={{ fontSize: 13, marginTop: 4, color: k === 'EXCLUSIONS' ? 'var(--accent)' : 'var(--text)' }}>
                    <Editable value={v} onCommit={(val) => s.setActiveRoe(k, val)} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* governed pipeline stats */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label>GOVERNED PIPELINE · LIVE JOBS</Label>
              <Btn onClick={() => s.setView('console')}>Open Console →</Btn>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8 }}>
              AI proposes · deterministic policy decides · humans approve · runners execute.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10, marginTop: 16 }}>
              {STAGE_ORDER.map((st) => {
                const m = STAGE_META[st]
                return (
                  <div key={st} style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        margin: '0 auto',
                        borderRadius: 11,
                        background: `color-mix(in srgb, ${m.color} 90%, transparent)`,
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                      }}
                    >
                      {m.glyph}
                    </div>
                    <div style={{ fontFamily: mono, fontSize: 22, fontWeight: 700, marginTop: 8 }}>{stageCount(st)}</div>
                    <div style={{ fontFamily: mono, fontSize: 8.5, letterSpacing: 0.6, color: 'var(--faint)', marginTop: 2, textTransform: 'uppercase' }}>
                      {m.label}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* phases */}
          <Card>
            <Label>ASSESSMENT PHASES</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
              {phases.map((p) => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 100, fontSize: 12.5, fontWeight: 600, fontFamily: mono, color: 'var(--text)' }}>{p.name}</div>
                  <div style={{ flex: 1, height: 8, background: 'var(--panel2)', borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{ width: `${p.pct}%`, height: '100%', background: p.color }} />
                  </div>
                  <div style={{ width: 76, textAlign: 'right', fontSize: 11.5, color: 'var(--muted)' }}>{p.tag}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* scope allow-list + exclusions */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <Label>SCOPE ALLOW-LIST & EXCLUSIONS</Label>
              <span style={{ fontSize: 11, color: 'var(--faint)' }}>Policy resolves every console target against this list</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 14 }}>
              <ScopeCol kind="inScope" label="✓ IN SCOPE" color="var(--ok)" items={eng.inScope} />
              <ScopeCol kind="exclusions" label="⊘ EXCLUDED" color="var(--accent)" items={eng.exclusions} />
            </div>
          </Card>
        </div>

        {/* right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* findings roll-up */}
          <Card>
            <Label>FINDINGS ROLL-UP</Label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14 }}>
              <div style={{ position: 'relative', width: 108, height: 108, flexShrink: 0 }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: `conic-gradient(${gradient})` }} />
                <div
                  style={{
                    position: 'absolute',
                    inset: 14,
                    borderRadius: '50%',
                    background: 'var(--panel)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 700 }}>{total}</div>
                  <div style={{ fontFamily: mono, fontSize: 8.5, letterSpacing: 1, color: 'var(--faint)' }}>FINDINGS</div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                {donutSegments.map((seg) => (
                  <div key={seg.sev} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0' }}>
                    <span style={{ width: 9, height: 9, borderRadius: 3, background: seg.color }} />
                    <span style={{ flex: 1, fontSize: 12.5 }}>{seg.sev}</span>
                    <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 13 }}>{seg.n}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)', fontSize: 12 }}>
              <span style={{ color: 'var(--muted)' }}>Validated / awaiting review</span>
              <span style={{ fontFamily: mono, fontWeight: 700 }}>
                {validated} / {total - validated}
              </span>
            </div>
          </Card>

          {/* approvals mini-queue */}
          <Card style={{ border: '1px solid color-mix(in srgb, var(--accent) 35%, var(--line))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Label style={{ color: 'var(--accent)' }}>◎ AWAITING HUMAN APPROVAL</Label>
              <span style={{ background: 'var(--grad-hot)', color: '#fff', fontFamily: mono, fontSize: 10, fontWeight: 700, borderRadius: 20, minWidth: 18, textAlign: 'center', padding: '1px 6px' }}>
                {pendingApproval.length}
              </span>
            </div>
            {pendingApproval.map((j) => (
              <div key={j.id} style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '12px 13px', marginTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{j.id}</span>
                  <Chip color="var(--accent)">{j.klass}</Chip>
                </div>
                <div style={{ fontSize: 13, marginTop: 6 }}>{j.obj}</div>
              </div>
            ))}
            <Btn variant="hot" style={{ width: '100%', marginTop: 12, textAlign: 'center' }} onClick={() => s.setView('approvals')}>
              Review approvals
            </Btn>
          </Card>

          {/* team */}
          <Card>
            <Label>ENGAGEMENT TEAM</Label>
            <div style={{ marginTop: 12 }}>
              {TEAM.map((p) => (
                <div key={p.ini} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '7px 0' }}>
                  <Avatar ini={p.ini} size={30} />
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{p.role}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      )}
    </div>
  )
}

// Hero B — narrative "Briefing" layout: same live data, report-style single column.
function Briefing() {
  const s = useStore()
  const eng = s.engagements.find((e) => e.id === s.activeEngId)
  if (!eng) return null
  const F = s.findings.filter((f) => (f.engId || 'ENG-2026-014') === s.activeEngId)
  const crit = F.filter((f) => f.sev === 'Critical').length
  const high = F.filter((f) => f.sev === 'High').length
  const T = s.tests.filter((t) => (t.engId || 'ENG-2026-014') === s.activeEngId)
  const passed = T.filter((t) => t.state === 'Passed').length
  const cov = T.length ? Math.round((passed / T.length) * 100) : 0
  const pending = s.jobs.filter((j) => j.stage === 'approval').length
  const denied = s.jobs.filter((j) => j.stage === 'denied').length

  return (
    <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 900 }}>
      <Card>
        <Label style={{ color: 'var(--brandA)' }}>EXECUTIVE BRIEFING</Label>
        <p style={{ fontSize: 15, lineHeight: 1.7, marginTop: 12 }}>
          <b>{eng.title}</b> is <b>{eng.status}</b> under written authority ({eng.roe.AUTHORITY}). Testing is bounded to{' '}
          <b>{eng.roe.WINDOW}</b> across {eng.roe.PROFILE}. To date the team has recorded{' '}
          <b style={{ color: 'var(--accent)' }}>{crit} critical</b> and <b style={{ color: '#ff7a45' }}>{high} high</b>{' '}
          findings across {T.length} test cases ({cov}% coverage). Deterministic policy has held throughout —{' '}
          <b>{denied}</b> intent(s) fail-closed, <b>{pending}</b> awaiting four-eyes approval, zero out-of-scope actions.
        </p>
      </Card>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
        {[
          { k: 'Findings', v: F.length, c: 'var(--brandA)' },
          { k: 'Coverage', v: cov + '%', c: 'var(--ok)' },
          { k: 'Awaiting approval', v: pending, c: 'var(--accent)' },
          { k: 'Policy denials', v: denied, c: 'var(--warn)' },
        ].map((m) => (
          <Card key={m.k}>
            <div style={{ fontFamily: mono, fontSize: 26, fontWeight: 700, color: m.c }}>{m.v}</div>
            <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.8, color: 'var(--faint)', textTransform: 'uppercase', marginTop: 6 }}>{m.k}</div>
          </Card>
        ))}
      </div>
      <Card>
        <Label>TOP FINDINGS</Label>
        <div style={{ marginTop: 10 }}>
          {F.slice(0, 4).map((f) => (
            <div key={f.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--line)', fontSize: 13 }}>
              <span style={{ fontFamily: mono, color: 'var(--faint)', width: 56 }}>{f.id}</span>
              <span style={{ flex: 1 }}>{f.title}</span>
              <span style={{ fontFamily: mono, fontSize: 11, color: SEV_COLOR[f.sev] }}>{f.sev}</span>
            </div>
          ))}
        </div>
        <Btn style={{ marginTop: 12 }} onClick={() => s.setView('findings')}>
          All findings →
        </Btn>
      </Card>
    </div>
  )
}

function ScopeCol({
  kind,
  label,
  color,
  items,
}: {
  kind: 'inScope' | 'exclusions'
  label: string
  color: string
  items: string[]
}) {
  const s = useStore()
  return (
    <div>
      <Label style={{ color }}>{label}</Label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
        {items.map((it, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--panel2)',
              border: '1px solid var(--line)',
              borderRadius: 9,
              padding: '9px 11px',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
            <span
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => s.editScope(kind, i, e.currentTarget.innerText.trim())}
              style={{ flex: 1, fontFamily: mono, fontSize: 12.5 }}
            >
              {it}
            </span>
            <button
              className="zbtn"
              onClick={() => s.removeScope(kind, i)}
              style={{ border: 'none', background: 'transparent', color: 'var(--faint)', cursor: 'pointer', fontSize: 14 }}
            >
              ×
            </button>
          </div>
        ))}
        <button
          className="zbtn"
          onClick={() => s.addScope(kind)}
          style={{
            border: '1px dashed var(--line)',
            background: 'transparent',
            borderRadius: 9,
            padding: '9px 11px',
            cursor: 'pointer',
            color: 'var(--muted)',
            fontSize: 12.5,
          }}
        >
          + Add {kind === 'inScope' ? 'in-scope target' : 'exclusion'}
        </button>
      </div>
    </div>
  )
}

export type { Finding }
