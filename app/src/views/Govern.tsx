import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { STAGE_META, STAGE_ORDER } from '../data/constants'
import { Btn, Card, Chip, mono, Pill, RISK_COLOR, ViewHead } from '../components/ui'

// Live four-eyes expiry countdown (SDD §4.2 "expiry countdown").
function ExpiryTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])
  const m = Math.floor(left / 60)
  const sec = left % 60
  const warn = left < 300
  return (
    <span style={{ color: warn ? 'var(--accent)' : 'var(--warn)', fontFamily: mono }}>
      ⏱ expires in {m}:{String(sec).padStart(2, '0')}
    </span>
  )
}

// ============================ APPROVALS & POLICY ============================
export function Approvals() {
  const s = useStore()
  const queue = s.jobs.filter((j) => j.stage === 'approval' && (j.engId || 'ENG-2026-014') === s.activeEngId)
  const canApprove = s.role === 'admin'

  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead
        eyebrow="GOVERN · FOUR-EYES & POLICY-AS-CODE"
        title="Approvals & Policy"
        sub="Exploit-class intents hold here for a second-person approval. Segregation of duties is enforced — the identity that proposed an intent can never approve it. Deterministic policy always runs before a human ever sees the request."
      />

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          FOUR-EYES QUEUE · {queue.length}
        </div>
        {queue.length === 0 && <div style={{ color: 'var(--muted)', fontSize: 13 }}>Queue clear — no intents awaiting approval.</div>}
        {queue.map((j) => (
          <div key={j.id} style={{ background: 'var(--panel2)', border: '1px solid color-mix(in srgb, var(--accent) 30%, var(--line))', borderRadius: 12, padding: 16, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{j.id}</span>
                  <Chip color="var(--accent)">{j.klass}</Chip>
                  <Chip color={RISK_COLOR[j.risk]}>{j.tool}</Chip>
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>{j.obj}</div>
                <div style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>{j.target}</div>
                <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 11.5, color: 'var(--muted)' }}>
                  <span>
                    Proposer: <b style={{ color: 'var(--text)' }}>{j.proposer}</b>
                  </span>
                  <span>
                    Approver: <b style={{ color: 'var(--text)' }}>{j.delegatedTo || (canApprove ? 'you (Admin)' : 'A. Svensson')}</b>
                  </span>
                  <ExpiryTimer seconds={42 * 60} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn onClick={() => s.delegateApproval(j.id)}>Delegate</Btn>
                {canApprove ? (
                  <>
                    <Btn variant="hot" onClick={() => s.denyJob(j.id)}>
                      Deny
                    </Btn>
                    <Btn variant="primary" onClick={() => s.approveJob(j.id)}>
                      Approve (4-eyes)
                    </Btn>
                  </>
                ) : (
                  <Pill color="var(--warn)">Awaiting Admin — you proposed this</Pill>
                )}
              </div>
            </div>
          </div>
        ))}
      </Card>

      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          POLICY-AS-CODE · DETERMINISTIC RULES
        </div>
        {s.policy.map((p) => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--brandA)', width: 60 }}>{p.id}</span>
            <span style={{ flex: 1, fontSize: 12.5 }}>{p.rule}</span>
            <Pill color={p.effect.startsWith('DENY') ? 'var(--accent)' : p.effect.startsWith('HOLD') ? 'var(--warn)' : 'var(--brandA)'}>{p.effect}</Pill>
            <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)', width: 130, textAlign: 'right' }}>
              {p.evals} evals · {p.denies} deny
            </span>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ============================ FINDINGS & EVIDENCE ============================
const SEV_COLOR: Record<string, string> = { Critical: '#ff3d6e', High: '#ff7a45', Medium: '#ffb020', Low: '#2E93E6' }
const REMED_COLOR: Record<string, string> = { Open: 'var(--faint)', Ticketed: 'var(--warn)', Fixed: 'var(--brandA)', Retest: 'var(--viol)', Closed: 'var(--ok)' }

export function Findings() {
  const s = useStore()
  const filters = ['All', 'Critical', 'High', 'Medium', 'Low', 'Open', 'Closed']
  let list = s.findings.filter((x) => (x.engId || 'ENG-2026-014') === s.activeEngId)
  const f = s.findFilter
  if (['Critical', 'High', 'Medium', 'Low'].includes(f)) list = list.filter((x) => x.sev === f)
  else if (f === 'Open') list = list.filter((x) => (x.remed || 'Open') !== 'Closed')
  else if (f === 'Closed') list = list.filter((x) => x.remed === 'Closed')

  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead
        eyebrow="GOVERN · FINDINGS & EVIDENCE"
        title="Findings & Evidence"
        sub="Each finding drills into hashed evidence (HTTP request/response, tool output, screenshots) preserved WORM. Validate a finding and drive it through the remediation lifecycle: Open → Ticketed → Fixed → Retest → Closed."
      />
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {filters.map((k) => (
          <button
            key={k}
            className="zbtn"
            onClick={() => s.setFindFilter(k)}
            style={{
              border: '1px solid var(--line)',
              borderRadius: 20,
              padding: '6px 14px',
              fontSize: 12,
              cursor: 'pointer',
              background: s.findFilter === k ? 'var(--grad)' : 'var(--chip)',
              color: s.findFilter === k ? '#fff' : 'var(--muted)',
            }}
          >
            {k}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {list.map((x) => (
          <Card key={x.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 280 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{x.id}</span>
                  <Chip color={SEV_COLOR[x.sev]}>{x.sev}</Chip>
                  <Chip>{x.owasp}</Chip>
                  {x.state === 'Validated' ? <Pill color="var(--ok)">✓ Validated</Pill> : <Pill color="var(--warn)">Awaiting review</Pill>}
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8 }}>{x.title}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>{x.note}</div>
                <div style={{ display: 'flex', gap: 14, marginTop: 10, fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>
                  <span>target {x.target}</span>
                  <span>conf {x.conf}</span>
                  <span>{x.evidence} evidence items</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <Btn onClick={() => s.openFinding(x.id)}>View evidence →</Btn>
                {x.state !== 'Validated' && (
                  <Btn variant="primary" onClick={() => s.validateFinding(x.id)}>
                    Validate
                  </Btn>
                )}
                <button
                  className="zbtn"
                  onClick={() => s.advRemed(x.id)}
                  style={{ border: '1px solid var(--line)', background: 'var(--chip)', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', color: REMED_COLOR[x.remed || 'Open'], fontSize: 12, fontWeight: 600, fontFamily: mono }}
                >
                  {x.remed || 'Open'} {x.ticket ? `· ${x.ticket}` : ''} →
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ============================ REPORTING ============================
export function Reporting() {
  const s = useStore()
  const cards = [
    { kind: 'Technical report', persona: 'pentester', desc: 'Full findings, evidence appendix, threat→test→finding traceability.' },
    { kind: 'Management report', persona: 'stakeholder', desc: 'Executive summary, risk posture, remediation status — no raw tooling.' },
    { kind: 'Remediation plan', persona: 'admin', desc: 'Ticketed items, owners, due dates, retest schedule.' },
  ]
  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead eyebrow="GOVERN · REPORTING" title="Reporting" sub="Role-tailored reports with a hashed evidence appendix and version history. Save a sealed version or export." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 16 }}>
        {cards.map((c) => {
          const forYou = c.persona === s.role
          return (
            <Card key={c.kind}>
              {forYou && <Pill color="var(--brandA)" style={{ marginBottom: 8, display: 'inline-block' }}>★ FOR YOU</Pill>}
              <div style={{ fontSize: 15, fontWeight: 700 }}>{c.kind}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8, lineHeight: 1.5, minHeight: 54 }}>{c.desc}</div>
              <Btn variant="primary" style={{ width: '100%', marginTop: 12, textAlign: 'center' }} onClick={() => s.openReport(c.kind)}>
                Preview →
              </Btn>
            </Card>
          )
        })}
      </div>
      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>VERSION HISTORY</div>
        {s.reportVersions.map((v, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
            <Pill color="var(--viol)">{v.v}</Pill>
            <span style={{ flex: 1, fontSize: 12.5 }}>{v.kind}</span>
            <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>
              {v.t} · {v.by}
            </span>
          </div>
        ))}
      </Card>
    </div>
  )
}

// ============================ ANALYTICS ============================
export function Analytics() {
  const s = useStore()
  const inEng = (id?: string) => (id || 'ENG-2026-014') === s.activeEngId
  const F = s.findings.filter((x) => inEng(x.engId))
  const T = s.tests.filter((x) => inEng(x.engId))
  const jobs = s.jobs.filter((x) => inEng(x.engId))
  const passed = T.filter((t) => t.state === 'Passed').length
  const coverage = T.length ? Math.round((passed / T.length) * 100) : 0
  const validated = F.filter((f) => f.state === 'Validated').length
  const remediated = F.filter((f) => f.remed === 'Closed' || f.remed === 'Fixed').length
  const denials = jobs.filter((j) => j.stage === 'denied').length

  const metrics = [
    { label: 'OWASP coverage', val: coverage + '%', color: 'var(--brandA)' },
    { label: 'Mean time-to-fix', val: '3.2d', color: 'var(--viol)' },
    { label: 'Validated / total', val: `${validated}/${F.length}`, color: 'var(--ok)' },
    { label: 'Policy denials', val: String(denials), color: 'var(--accent)' },
  ]
  const sevDist = (['Critical', 'High', 'Medium', 'Low'] as const).map((sev) => ({ sev, n: F.filter((f) => f.sev === sev).length, color: SEV_COLOR[sev] }))
  const byStage = STAGE_ORDER.map((st) => ({ label: STAGE_META[st].label, n: jobs.filter((j) => j.stage === st).length, color: STAGE_META[st].color }))
  const overTime = [1, 2, 2, 3, 4, 5, 5]

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead eyebrow="GOVERN · ANALYTICS" title="Analytics" sub="Coverage, mean-time-to-fix, validation/remediation progress and policy denials across the engagement." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 16 }}>
        {metrics.map((m) => (
          <Card key={m.label}>
            <div style={{ fontFamily: mono, fontSize: 28, fontWeight: 700, color: m.color }}>{m.val}</div>
            <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: 0.8, color: 'var(--faint)', textTransform: 'uppercase', marginTop: 6 }}>{m.label}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 16 }}>FINDINGS OVER TIME</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 130 }}>
            {overTime.map((v, i) => (
              <div key={i} style={{ flex: 1, background: 'var(--grad)', borderRadius: '6px 6px 0 0', height: `${(v / 5) * 100}%` }} />
            ))}
          </div>
          <div style={{ fontFamily: mono, fontSize: 10, color: 'var(--faint)', marginTop: 8, textAlign: 'center' }}>Day 1 → Day 7</div>
        </Card>
        <Card>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 16 }}>SEVERITY DISTRIBUTION</div>
          {sevDist.map((sd) => (
            <div key={sd.sev} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ width: 62, fontSize: 12 }}>{sd.sev}</span>
              <div style={{ flex: 1, height: 12, background: 'var(--panel2)', borderRadius: 6, overflow: 'hidden' }}>
                <div style={{ width: `${(sd.n / (F.length || 1)) * 100}%`, height: '100%', background: sd.color }} />
              </div>
              <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 12, width: 20, textAlign: 'right' }}>{sd.n}</span>
            </div>
          ))}
        </Card>
        <Card style={{ gridColumn: '1 / -1' }}>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 16 }}>JOBS BY PIPELINE STAGE</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 120 }}>
            {byStage.map((b) => (
              <div key={b.label} style={{ flex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
                <div style={{ fontFamily: mono, fontSize: 15, fontWeight: 700 }}>{b.n}</div>
                <div style={{ background: b.color, borderRadius: '6px 6px 0 0', height: `${(b.n / 3) * 70 + 6}%`, marginTop: 6 }} />
                <div style={{ fontFamily: mono, fontSize: 9, color: 'var(--faint)', marginTop: 6 }}>{b.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div style={{ marginTop: 12, fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>Remediated (fixed/closed): {remediated} / {F.length}</div>
    </div>
  )
}
