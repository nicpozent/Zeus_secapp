import { useStore } from '../store/useStore'
import { Btn, Card, Chip, mono, Pill, RISK_COLOR, ViewHead } from '../components/ui'

export function ThreatModel() {
  const s = useStore()
  const threats = s.threats.filter((t) => (t.engId || 'ENG-2026-014') === s.activeEngId)

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead
        eyebrow="THREAT MODEL · STRIDE + DFD"
        title="Threat model & data-flow"
        sub="Cohere proposes candidate STRIDE threats from an architecture description; every AI-tagged threat requires human review before it counts. Derive a test case from any threat to keep threat → test → finding traceability."
      />

      {/* STRIDE generator */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>
          ✦ COHERE STRIDE GENERATOR · PROPOSALS ONLY
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <input
            value={s.strideInput}
            onChange={(e) => s.setStride(e.target.value)}
            placeholder="Describe the architecture (e.g. customer login, orders API, payments gateway, data store)…"
            style={{ flex: 1, background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 14px', color: 'var(--text)', fontSize: 13 }}
          />
          <Btn variant="primary" onClick={s.genStride}>
            ✦ Generate candidates
          </Btn>
        </div>
      </Card>

      {/* DFD */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>DATA-FLOW DIAGRAM · TRUST BOUNDARIES</div>
          <Btn onClick={s.addDfd}>+ Add node</Btn>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 16, flexWrap: 'wrap' }}>
          {s.dfd.map((d, i) => {
            const excl = (d.kind || '').includes('excl')
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div
                  style={{
                    background: excl ? 'color-mix(in srgb,var(--accent) 8%,var(--panel2))' : 'var(--panel2)',
                    border: `1px solid ${excl ? 'color-mix(in srgb,var(--accent) 45%,var(--line))' : 'var(--line)'}`,
                    borderRadius: 12,
                    padding: '12px 16px',
                    minWidth: 108,
                    textAlign: 'center',
                  }}
                >
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => s.editDfd(i, e.currentTarget.innerText.trim())}
                    style={{ fontSize: 13, fontWeight: 700 }}
                  >
                    {d.name}
                  </div>
                  <div style={{ fontFamily: mono, fontSize: 9.5, color: 'var(--faint)', marginTop: 4 }}>{d.kind}</div>
                </div>
                {i < s.dfd.length - 1 && <span style={{ color: 'var(--faint)', fontSize: 18 }}>→</span>}
              </div>
            )
          })}
        </div>
      </Card>

      {/* threats table */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>THREATS · {threats.length}</div>
          <Btn onClick={s.addThreat}>+ Add threat</Btn>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                {['ID', 'THREAT', 'STRIDE', 'ASSET', 'RISK', 'RESIDUAL', 'MITIGATION', 'TEST'].map((h) => (
                  <th key={h} style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {threats.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--faint)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    {t.id}
                    {t.ai && (
                      <Pill color="var(--viol)" style={{ marginLeft: 6 }}>
                        AI
                      </Pill>
                    )}
                  </td>
                  <td style={{ fontSize: 12.5, padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <span contentEditable suppressContentEditableWarning onBlur={(e) => s.editThreat(t.id, 'title', e.currentTarget.innerText.trim())}>
                      {t.title}
                    </span>
                  </td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <Chip>{t.stride}</Chip>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.asset}</td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <Chip color={RISK_COLOR[t.risk]}>{t.risk}</Chip>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.residual}</td>
                  <td style={{ fontSize: 12, color: 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)', maxWidth: 220 }}>
                    <span contentEditable suppressContentEditableWarning onBlur={(e) => s.editThreat(t.id, 'mitig', e.currentTarget.innerText.trim())}>
                      {t.mitig}
                    </span>
                  </td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    {t.test && t.test !== '—' ? (
                      <Pill color="var(--brandA)">{t.test}</Pill>
                    ) : (
                      <Btn onClick={() => s.deriveTest(t.id)} style={{ padding: '5px 10px', fontSize: 11.5 }}>
                        Derive test
                      </Btn>
                    )}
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
