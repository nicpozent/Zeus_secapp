import { useStore } from '../store/useStore'
import { PERSONAS } from '../data/constants'
import { Btn, Card, Pill, mono, ViewHead } from '../components/ui'

export function Runbooks() {
  const s = useStore()

  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead
        eyebrow="RUNBOOKS · METHODOLOGY PLAYBOOKS"
        title="Runbooks"
        sub="Per-persona methodology playbooks with tickable steps. Attaching a runbook to the engagement is audited."
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {s.runbooks.map((r) => {
          const done = r.steps.filter((st) => st.done).length
          const pct = Math.round((done / r.steps.length) * 100)
          const persona = PERSONAS.find((p) => p.id === r.role)
          return (
            <Card key={r.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{r.title}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <Pill color="var(--brandA)">{persona?.name || r.role}</Pill>
                    <Pill>{r.owner}</Pill>
                  </div>
                </div>
                <Btn variant={r.attached ? 'primary' : 'ghost'} onClick={() => s.attachRunbook(r.id)}>
                  {r.attached ? '✓ Attached' : 'Attach'}
                </Btn>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14 }}>
                <div style={{ flex: 1, height: 7, background: 'var(--panel2)', borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--grad)' }} />
                </div>
                <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--muted)' }}>
                  {done}/{r.steps.length}
                </span>
              </div>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {r.steps.map((st, i) => (
                  <button
                    key={i}
                    className="zbtn"
                    onClick={() => s.toggleRunStep(r.id, i)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text)', textAlign: 'left', padding: '4px 2px' }}
                  >
                    <span
                      style={{
                        width: 17,
                        height: 17,
                        borderRadius: 5,
                        border: `1px solid ${st.done ? 'var(--ok)' : 'var(--line)'}`,
                        background: st.done ? 'var(--ok)' : 'transparent',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 11,
                        flexShrink: 0,
                      }}
                    >
                      {st.done ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: 12.5, color: st.done ? 'var(--faint)' : 'var(--text)', textDecoration: st.done ? 'line-through' : 'none' }}>
                      {st.t}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
