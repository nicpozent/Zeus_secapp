import { useStore } from '../store/useStore'
import { Card, mono, Pill, ViewHead } from '../components/ui'

// OWASP coverage matrix — derived from test-case state (SDD §4.1).
const OWASP_WEB = [
  { code: 'A01', name: 'Broken Access Control' },
  { code: 'A02', name: 'Cryptographic Failures' },
  { code: 'A03', name: 'Injection' },
  { code: 'A04', name: 'Insecure Design' },
  { code: 'A05', name: 'Security Misconfiguration' },
  { code: 'A06', name: 'Vulnerable Components' },
  { code: 'A07', name: 'Auth Failures' },
  { code: 'A08', name: 'Integrity Failures' },
  { code: 'A09', name: 'Logging Failures' },
  { code: 'A10', name: 'SSRF' },
]

const STATE_COLOR: Record<string, string> = {
  Passed: 'var(--ok)',
  Running: 'var(--brandA)',
  Draft: 'var(--faint)',
  Failed: 'var(--accent)',
}

export function TestPlan() {
  const s = useStore()
  const tests = s.tests.filter((t) => (t.engId || 'ENG-2026-014') === s.activeEngId)
  const findings = s.findings

  // coverage: map OWASP codes → status
  const cover = (code: string): 'Finding' | 'Tested' | 'Not covered' => {
    const hasFinding = findings.some((f) => f.owasp.includes(code))
    if (hasFinding) return 'Finding'
    const tested = tests.some((t) => t.profile.includes(code) && t.state === 'Passed')
    if (tested) return 'Tested'
    return 'Not covered'
  }
  const coverColor = (v: string) => (v === 'Finding' ? 'var(--accent)' : v === 'Tested' ? 'var(--ok)' : 'var(--faint)')

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead
        eyebrow="TEST PLAN · OWASP COVERAGE"
        title="Coverage matrix & test cases"
        sub="Every test case is traceable to a threat. The OWASP Top-10 matrix shows coverage at a glance — cells go from not-covered to tested to finding as work progresses."
      />

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 14 }}>
          OWASP TOP-10 (WEB) · COVERAGE
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
          {OWASP_WEB.map((o) => {
            const v = cover(o.code)
            const c = coverColor(v)
            return (
              <div
                key={o.code}
                style={{
                  background: `color-mix(in srgb, ${c} 8%, var(--panel2))`,
                  border: `1px solid color-mix(in srgb, ${c} 35%, var(--line))`,
                  borderRadius: 10,
                  padding: '11px 12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700 }}>{o.code}</span>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
                </div>
                <div style={{ fontSize: 11.5, marginTop: 6, color: 'var(--muted)' }}>{o.name}</div>
                <div style={{ fontFamily: mono, fontSize: 9.5, color: c, marginTop: 6, textTransform: 'uppercase', letterSpacing: 0.6 }}>{v}</div>
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          TEST CASES · TRACEABLE TO THREATS
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 820 }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                {['ID', 'TEST CASE', 'FROM THREAT', 'PROFILE', 'STATE', 'RESULT', 'OWNER'].map((h) => (
                  <th key={h} style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tests.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--faint)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.id}</td>
                  <td style={{ fontSize: 12.5, padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.title}</td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <Pill color="var(--viol)">{t.from}</Pill>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--muted)', fontFamily: mono, padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.profile}</td>
                  <td style={{ padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>
                    <Pill color={STATE_COLOR[t.state] || 'var(--muted)'}>{t.state}</Pill>
                  </td>
                  <td style={{ fontSize: 12, color: t.result.includes('Vulnerable') ? 'var(--accent)' : 'var(--muted)', padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.result}</td>
                  <td style={{ fontFamily: mono, fontSize: 11.5, padding: '11px 10px', borderBottom: '1px solid var(--line)' }}>{t.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
