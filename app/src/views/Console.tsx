import { useStore } from '../store/useStore'
import { STAGE_META, STAGE_ORDER } from '../data/constants'
import { Btn, Card, Chip, mono, Pill, RISK_COLOR, ViewHead } from '../components/ui'
import type { Job } from '../types'

export function Console() {
  const s = useStore()
  const jobs = s.jobs.filter((j) => (j.engId || 'ENG-2026-014') === s.activeEngId)
  const canTarget = ['pentester', 'hacker'].includes(s.role)

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead
        eyebrow="ASSESSMENT CONSOLE · GOVERNED EXECUTION"
        title={<>ActionIntent → Policy → Approval → JobManifest</>}
        sub="No model output can directly cause command execution. Every job is a schema-constrained intent that must clear each gate. Advance a job to walk it through the pipeline — exploit-class jobs hold for four-eyes approval, and out-of-scope targets fail closed."
      />

      {canTarget && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <Btn variant="primary" onClick={s.openTarget}>
            + New target / intent
          </Btn>
          <Btn variant="soft" style={{ color: 'var(--warn)' }} onClick={() => s.requestCap('Internal-network testing')}>
            ⚑ Request internal-network testing
          </Btn>
          <Btn variant="soft" style={{ color: 'var(--viol)' }} onClick={() => s.requestCap('Privilege escalation')}>
            ⚑ Request privilege-escalation
          </Btn>
        </div>
      )}

      {/* stage header row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 10, marginBottom: 16 }}>
        {STAGE_ORDER.map((st) => {
          const m = STAGE_META[st]
          return (
            <div
              key={st}
              style={{
                textAlign: 'center',
                border: `1px solid color-mix(in srgb, ${m.color} 40%, var(--line))`,
                borderRadius: 12,
                padding: '14px 6px',
                background: 'var(--panel)',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  margin: '0 auto 8px',
                  borderRadius: 9,
                  background: m.color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                }}
              >
                {m.glyph}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700 }}>{m.label}</div>
              <div style={{ fontFamily: mono, fontSize: 8.5, letterSpacing: 0.6, color: 'var(--faint)', textTransform: 'uppercase', marginTop: 3 }}>
                {m.sub}
              </div>
            </div>
          )
        })}
      </div>

      {/* job rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {jobs.map((j) => (
          <JobRow key={j.id} job={j} />
        ))}
      </div>
    </div>
  )
}

function JobRow({ job: j }: { job: Job }) {
  const s = useStore()
  const idx = STAGE_ORDER.indexOf(j.stage)
  const denied = j.stage === 'denied'
  const m = STAGE_META[j.stage]
  const nextLabel = idx >= 0 && idx < STAGE_ORDER.length - 1 ? STAGE_META[STAGE_ORDER[idx + 1]].label : ''
  const atApprovalHold = j.stage === 'approval' && j.fourEyes
  const canAdvance = !denied && idx >= 0 && idx < STAGE_ORDER.length - 1 && !atApprovalHold

  return (
    <Card style={{ padding: 0, overflow: 'hidden', borderColor: denied ? 'color-mix(in srgb, var(--accent) 35%, var(--line))' : 'var(--line)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 18px' }}>
        <div style={{ width: 84, flexShrink: 0 }}>
          <div style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{j.id}</div>
          <Chip color={RISK_COLOR[j.risk]} style={{ marginTop: 6 }}>
            {j.tool}
          </Chip>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{j.obj}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap', fontFamily: mono, fontSize: 11, color: 'var(--muted)' }}>
            <span>{j.target}</span>
            <span style={{ color: 'var(--faint)' }}>{j.klass}</span>
            <span style={{ color: 'var(--faint)' }}>
              risk · <span style={{ color: RISK_COLOR[j.risk] }}>{j.risk}</span>
            </span>
            {j.attack && <span style={{ color: 'var(--faint)' }}>ATT&CK · {j.attack}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <Pill color={m.color}>
            {m.glyph} {m.label}
          </Pill>
          <button
            className="zbtn"
            onClick={() => s.openJob(j.id)}
            title="View JobManifest"
            style={{ border: '1px solid var(--line)', background: 'var(--chip)', borderRadius: 8, padding: '5px 9px', cursor: 'pointer', color: 'var(--muted)' }}
          >
            ⋯
          </button>
          {atApprovalHold && <Pill color="var(--accent)">Four-eyes ◎</Pill>}
          {canAdvance && (
            <Btn variant="primary" onClick={() => s.advanceJob(j.id)}>
              Advance to {nextLabel} →
            </Btn>
          )}
        </div>
      </div>
      {denied && j.denyReason && (
        <div
          style={{
            borderTop: '1px solid color-mix(in srgb, var(--accent) 30%, var(--line))',
            background: 'color-mix(in srgb, var(--accent) 9%, transparent)',
            padding: '11px 18px',
            fontSize: 12.5,
            color: 'var(--text)',
            display: 'flex',
            gap: 8,
          }}
        >
          <span style={{ color: 'var(--accent)' }}>⊘</span>
          {j.denyReason}
        </div>
      )}
    </Card>
  )
}
