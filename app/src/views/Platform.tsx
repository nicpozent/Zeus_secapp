import type { ReactNode } from 'react'
import { useStore } from '../store/useStore'
import { Btn, Card, Chip, mono, Pill, ViewHead } from '../components/ui'

// ============================ TOOL ADAPTERS ============================
export function Adapters() {
  const s = useStore()
  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead
        eyebrow="PLATFORM · TOOL ADAPTERS"
        title="Tool Adapters"
        sub="Adapters, not a shell. Each Kali tool is wrapped by a versioned, allow-listed adapter: a fixed command template ← bounded JSON params → normalised observations."
      />
      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 960 }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                {['TOOL', 'VER', 'KALI PACKAGE', 'CLASS', 'BOUNDED PARAM SCHEMA', 'ATT&CK', 'STATUS'].map((h) => (
                  <th key={h} style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.adapters.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontFamily: mono, fontSize: 12.5, fontWeight: 600, padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{a.tool}</td>
                  <td style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--faint)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{a.ver}</td>
                  <td style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{a.pkg}</td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <Chip color={a.klass.includes('exploit') || a.klass.includes('privilege') ? 'var(--accent)' : a.klass === 'passive' ? 'var(--brandA)' : 'var(--warn)'}>{a.klass}</Chip>
                  </td>
                  <td style={{ fontFamily: mono, fontSize: 11, color: 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)', maxWidth: 260 }}>{a.schema}</td>
                  <td style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--faint)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{a.attack}</td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <button
                      className="zbtn"
                      onClick={() => s.toggleAdapter(a.id)}
                      style={{
                        border: '1px solid var(--line)',
                        borderRadius: 20,
                        padding: '5px 12px',
                        cursor: 'pointer',
                        fontFamily: mono,
                        fontSize: 11,
                        fontWeight: 600,
                        background: a.status === 'Enabled' ? 'color-mix(in srgb, var(--ok) 16%, transparent)' : 'var(--chip)',
                        color: a.status === 'Enabled' ? 'var(--ok)' : 'var(--faint)',
                      }}
                    >
                      {a.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

// ============================ OSINT CONNECTORS ============================
export function Connectors() {
  const s = useStore()
  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead
        eyebrow="PLATFORM · OSINT CONNECTORS"
        title="OSINT Connectors"
        sub="Read-only source feeds. Dark-web monitoring routes to these connector APIs + Cohere correlation only — never to a Kali runner."
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
        {s.connectors.map((c) => {
          const on = c.status === 'Connected'
          return (
            <Card key={c.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 700 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{c.kind}</div>
                  <div style={{ marginTop: 8 }}>
                    <Pill color="var(--viol)">✦ COHERE-CORRELATED</Pill>
                  </div>
                </div>
                <button
                  className="zbtn"
                  onClick={() => s.toggleConnector(c.id)}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 20,
                    padding: '5px 13px',
                    cursor: 'pointer',
                    fontFamily: mono,
                    fontSize: 11,
                    fontWeight: 600,
                    background: on ? 'color-mix(in srgb, var(--ok) 16%, transparent)' : 'var(--chip)',
                    color: on ? 'var(--ok)' : 'var(--faint)',
                  }}
                >
                  {on ? '● Connected' : '○ Connect'}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 12, fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>
                <span>rate {c.rate}</span>
                <span>last {c.last}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

// ============================ KALI RUNNERS ============================
const RUNNER_STATE_COLOR: Record<string, string> = {
  Running: 'var(--ok)',
  'Sealing evidence': 'var(--brandA)',
  Idle: 'var(--faint)',
  Terminated: 'var(--accent)',
}

export function Runners() {
  const s = useStore()
  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <ViewHead
          eyebrow="PLATFORM · EPHEMERAL KALI RUNNERS"
          title="Kali Runners"
          sub="Per-job container/VM with JIT credentials and egress restricted to in-scope targets, destroyed after the job. The kill-switch tears down every runner and halts running jobs."
        />
        <Btn variant="hot" onClick={s.killAll} style={{ marginTop: 8 }}>
          ◼ Kill-switch (stop all)
        </Btn>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {s.runners.map((r) => (
          <Card key={r.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: mono, fontSize: 13, fontWeight: 700 }}>{r.id}</span>
                  <Pill color={RUNNER_STATE_COLOR[r.state]}>{r.state}</Pill>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 8, fontFamily: mono, fontSize: 11, color: 'var(--muted)', flexWrap: 'wrap' }}>
                  <span>{r.image}</span>
                  <span>job {r.job}</span>
                  <span>zone {r.zone}</span>
                  <span>ttl {r.ttl}</span>
                  <span>cpu {r.cpu}</span>
                </div>
                <pre
                  style={{
                    marginTop: 12,
                    background: 'var(--panel2)',
                    border: '1px solid var(--line)',
                    borderRadius: 10,
                    padding: 12,
                    fontFamily: mono,
                    fontSize: 11,
                    color: 'var(--muted)',
                    lineHeight: 1.6,
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {r.log.join('\n')}
                </pre>
              </div>
              {r.state !== 'Terminated' && (
                <Btn variant="hot" onClick={() => s.killRunner(r.id)}>
                  Tear down
                </Btn>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ============================ INTEGRATIONS & KEYS ============================
function EditableField({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onCommit(e.currentTarget.innerText.trim())}
      style={{ fontFamily: mono, fontSize: 12.5, color: 'var(--text)' }}
    >
      {value || '— not set —'}
    </span>
  )
}

export function Settings() {
  const s = useStore()
  const st = s.settings
  return (
    <div data-view style={{ maxWidth: 1000, margin: '0 auto' }}>
      <ViewHead
        eyebrow="PLATFORM · INTEGRATIONS & KEYS"
        title="Integrations & Keys"
        sub="Click any value to edit. Saving seals config to the vault and appends an audit event."
      />
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 14 }}>KALI EXECUTION BACKEND</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Runner backend / mode"><EditableField value={st.kaliMode} onCommit={(v) => s.setSetting('kaliMode', v)} /></Field>
          <Field label="Image"><EditableField value={st.kaliImage} onCommit={(v) => s.setSetting('kaliImage', v)} /></Field>
          <Field label="Endpoint"><EditableField value={st.kaliEndpoint} onCommit={(v) => s.setSetting('kaliEndpoint', v)} /></Field>
          <Field label="Auth"><EditableField value={st.kaliAuth} onCommit={(v) => s.setSetting('kaliAuth', v)} /></Field>
          <Field label="Warm pool"><EditableField value={st.kaliPool} onCommit={(v) => s.setSetting('kaliPool', v)} /></Field>
          <Field label="Egress policy"><EditableField value={st.egress} onCommit={(v) => s.setSetting('egress', v)} /></Field>
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 14 }}>COHERE GATEWAY</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Endpoint"><EditableField value={st.cohereEndpoint} onCommit={(v) => s.setSetting('cohereEndpoint', v)} /></Field>
          <Field label="Model"><EditableField value={st.cohereModel} onCommit={(v) => s.setSetting('cohereModel', v)} /></Field>
          <Field label="API key"><EditableField value={st.cohereKey} onCommit={(v) => s.setSetting('cohereKey', v)} /></Field>
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 14 }}>OSINT CONNECTOR API KEYS</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {s.connectors
            .filter((c) => Object.prototype.hasOwnProperty.call(st.keys, c.id))
            .map((c) => (
              <Field key={c.id} label={c.name}>
                <EditableField value={st.keys[c.id]} onCommit={(v) => s.setConnKey(c.id, v)} />
              </Field>
            ))}
        </div>
      </Card>

      <Btn variant="primary" onClick={s.saveSettings}>
        Save & seal to vault
      </Btn>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px' }}>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ marginTop: 5 }}>{children}</div>
    </div>
  )
}
