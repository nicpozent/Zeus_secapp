import { useStore } from '../store/useStore'
import { CAP_MATRIX, PERSONAS } from '../data/constants'
import { Avatar, Btn, Card, mono, Pill, ViewHead } from '../components/ui'
import { initials } from '../lib/util'

const ROLE_COLOR: Record<string, string> = {
  pentester: 'var(--brandA)',
  hacker: 'var(--accent)',
  admin: 'var(--viol)',
  stakeholder: 'var(--warn)',
}

export function Access() {
  const s = useStore()

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <ViewHead
          eyebrow="ADMINISTER · ACCESS & ROLES"
          title="Access & Roles"
          sub="Principals are provisioned from Azure Entra ID. App-role assignment maps to a persona and its server-side capability set. Capability requests are granted or denied here."
        />
        <div style={{ marginTop: 8 }}>
          <Btn onClick={s.syncEntra}>⟳ Sync Entra ID</Btn>
        </div>
      </div>
      {s.entraSync && (
        <div style={{ marginBottom: 16, fontSize: 12.5, color: 'var(--ok)', fontFamily: mono }}>✓ {s.entraSync}</div>
      )}

      {/* capability requests */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          CAPABILITY REQUESTS
        </div>
        {s.capRequests.map((r) => (
          <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)', width: 44 }}>{r.id}</span>
            <div style={{ minWidth: 200 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{r.cap}</div>
              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                {r.by} · {r.role}
              </div>
            </div>
            <span style={{ flex: 1, fontSize: 12, color: 'var(--muted)', minWidth: 200 }}>{r.reason}</span>
            {r.status === 'Pending' ? (
              s.role === 'admin' ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <Btn onClick={() => s.denyCap(r.id)}>Deny</Btn>
                  <Btn variant="primary" onClick={() => s.grantCap(r.id)}>
                    Grant
                  </Btn>
                </div>
              ) : (
                <Pill color="var(--warn)">Pending</Pill>
              )
            ) : (
              <Pill color={r.status === 'Granted' ? 'var(--ok)' : 'var(--accent)'}>{r.status}</Pill>
            )}
          </div>
        ))}
      </Card>

      {/* entra principals */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          ENTRA ID PRINCIPALS → APP-ROLE MAPPING
        </div>
        {s.entra.map((u) => (
          <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            {u.type === 'user' ? (
              <Avatar ini={initials(u.name)} size={30} />
            ) : (
              <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--panel2)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>◫</div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{u.email}</div>
            </div>
            <span style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--faint)' }}>{u.obj}</span>
            <button
              className="zbtn"
              onClick={() => s.setEntraRole(u.id)}
              title="Cycle app-role"
              style={{ border: '1px solid var(--line)', borderRadius: 20, padding: '5px 13px', cursor: 'pointer', fontFamily: mono, fontSize: 11, fontWeight: 600, background: `color-mix(in srgb, ${ROLE_COLOR[u.appRole]} 16%, transparent)`, color: ROLE_COLOR[u.appRole] }}
            >
              {PERSONAS.find((p) => p.id === u.appRole)?.name || u.appRole} ⇅
            </button>
          </div>
        ))}
      </Card>

      {/* capability matrix */}
      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          CAPABILITY MATRIX
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                  CAPABILITY
                </th>
                {PERSONAS.map((p) => (
                  <th key={p.id} style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 0.6, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CAP_MATRIX.map((row) => (
                <tr key={row.cap}>
                  <td style={{ fontSize: 12.5, padding: '10px', borderBottom: '1px solid var(--line)' }}>{row.cap}</td>
                  {PERSONAS.map((p) => {
                    const v = row.p[p.id]
                    return (
                      <td key={p.id} style={{ textAlign: 'center', padding: '10px', borderBottom: '1px solid var(--line)' }}>
                        {v === true ? (
                          <span style={{ color: 'var(--ok)', fontWeight: 700 }}>✓</span>
                        ) : v === 'req' ? (
                          <span style={{ fontFamily: mono, fontSize: 10, color: 'var(--warn)' }}>request</span>
                        ) : (
                          <span style={{ color: 'var(--faint)' }}>—</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
