import { useStore } from '../store/useStore'
import { Card, mono, Pill, ViewHead } from '../components/ui'

const ACTION_COLOR: Record<string, string> = {
  JOB_DENIED: 'var(--accent)',
  JOB_APPROVED: 'var(--ok)',
  EVIDENCE_SEALED: 'var(--brandA)',
  INTENT_PROPOSED: 'var(--viol)',
  FINDING_VALIDATED: 'var(--ok)',
  ENGAGEMENT_ACTIVATED: 'var(--warn)',
  ENGAGEMENT_AUTHORISED: 'var(--warn)',
  KILL_SWITCH: 'var(--accent)',
  STRIDE_GENERATED: 'var(--viol)',
  CAP_GRANTED: 'var(--ok)',
  CAP_DENIED: 'var(--accent)',
}

export function AiAudit() {
  const s = useStore()
  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <ViewHead
        eyebrow="INTELLIGENCE · AI BOUNDARY & AUDIT"
        title="AI & Audit"
        sub="Cohere reasons and correlates through a minimising gateway. It never gets a shell and never authorises or executes. Every mutation appends a hash-chained audit event."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <Card>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>COHERE GATEWAY · POSTURE</div>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Row k="Endpoint" v={s.settings.cohereEndpoint} />
            <Row k="Model" v={s.settings.cohereModel} />
            <Row k="Content policy" v="minimised · PII-redacted · logged" />
            <Row k="Return type" v="proposals only (untrusted data)" />
          </div>
        </Card>
        <Card style={{ border: '1px solid color-mix(in srgb, var(--viol) 40%, var(--line))' }}>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--viol)', fontWeight: 600 }}>THE AI BOUNDARY</div>
          <div style={{ marginTop: 12, fontSize: 13, lineHeight: 1.6 }}>
            The LLM <b>may</b> interpret, plan, draft, correlate and summarise.
            <br />
            The LLM <b style={{ color: 'var(--accent)' }}>never</b> authorises, never executes, never gets a shell.
            <br />
            <span style={{ color: 'var(--muted)' }}>
              Every action is a schema-constrained ActionIntent that must clear deterministic policy, four-eyes approval and a
              signed JobManifest before an ephemeral Kali runner executes it.
            </span>
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          IMMUTABLE AUDIT STREAM · HASH-CHAINED
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {s.audit.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)', width: 68 }}>{a.t}</span>
              <Pill color={ACTION_COLOR[a.action] || 'var(--muted)'} style={{ width: 168, textAlign: 'center' }}>
                {a.action}
              </Pill>
              <span style={{ flex: 1, fontSize: 12.5, color: 'var(--text)' }}>{a.detail}</span>
              <span style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--faint)' }}>{a.actor}</span>
              <span style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--viol)' }}>{a.hash}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
      <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{k}</span>
      <span style={{ fontFamily: mono, fontSize: 12, color: 'var(--text)', textAlign: 'right' }}>{v}</span>
    </div>
  )
}
