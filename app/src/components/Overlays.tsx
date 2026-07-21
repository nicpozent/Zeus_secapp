import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '../store/useStore'
import { Btn, mono, Pill } from './ui'
import type { ViewId } from '../types'

// ---------- generic modal shell ----------
function Overlay({ children, onClose, width = 640 }: { children: ReactNode; onClose: () => void; width?: number }) {
  return (
    <div
      className="zov"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(4,8,20,.62)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '8vh',
        zIndex: 60,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width,
          maxWidth: '92vw',
          maxHeight: '82vh',
          overflowY: 'auto',
          background: 'var(--panel)',
          border: '1px solid var(--line)',
          borderRadius: 16,
          boxShadow: 'var(--shadow)',
          animation: 'zrise .2s ease both',
        }}
      >
        {children}
      </div>
    </div>
  )
}

function ModalHead({ title, sub, onClose }: { title: string; sub?: string; onClose: () => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
      <div>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 700 }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{sub}</div>}
      </div>
      <button className="zbtn" onClick={onClose} style={{ border: 'none', background: 'var(--chip)', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
        ×
      </button>
    </div>
  )
}

// ---------- Job manifest modal ----------
function JobModal() {
  const s = useStore()
  const j = s.jobs.find((x) => x.id === s.jobModal)
  if (!j) return null
  return (
    <Overlay onClose={s.closeModal}>
      <ModalHead title={`JobManifest · ${j.id}`} sub={`${j.tool} · ${j.klass}`} onClose={s.closeModal} />
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <Pill color="var(--brandA)">{j.tool}</Pill>
          <Pill color="var(--warn)">risk · {j.risk}</Pill>
          {j.fourEyes && <Pill color="var(--accent)">four-eyes</Pill>}
          {j.internal && <Pill color="var(--viol)">internal</Pill>}
        </div>
        <Kv k="Objective" v={j.obj} />
        <Kv k="Target" v={j.target} />
        <Kv k="Proposer" v={j.proposer} />
        <Kv k="Signed by" v={j.by || '— pending —'} />
        {j.attack && <Kv k="ATT&CK" v={j.attack} />}
        <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', marginTop: 14, marginBottom: 6 }}>BOUNDED PARAMETERS</div>
        <pre style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: 14, fontFamily: mono, fontSize: 12, color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
          {j.params}
        </pre>
        {j.denyReason && (
          <div style={{ marginTop: 12, background: 'color-mix(in srgb, var(--accent) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--accent) 35%, var(--line))', borderRadius: 10, padding: 12, fontSize: 12.5 }}>
            ⊘ {j.denyReason}
          </div>
        )}
      </div>
    </Overlay>
  )
}

function Kv({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '7px 0', borderBottom: '1px solid var(--line)' }}>
      <span style={{ width: 96, fontFamily: mono, fontSize: 10.5, color: 'var(--faint)', textTransform: 'uppercase', letterSpacing: 0.6 }}>{k}</span>
      <span style={{ flex: 1, fontSize: 12.5 }}>{v}</span>
    </div>
  )
}

// ---------- Evidence drill-down ----------
function EvidenceModal() {
  const s = useStore()
  const fid = s.evidenceModal
  if (!fid) return null
  const finding = s.findings.find((f) => f.id === fid)
  const items = s.evidence[fid] || []
  return (
    <Overlay onClose={s.closeModal} width={720}>
      <ModalHead title={`Evidence · ${fid}`} sub={finding?.title} onClose={s.closeModal} />
      <div style={{ padding: 20 }}>
        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 14 }}>
          Each artifact is hashed on capture and stored WORM (write-once). Nothing is editable.
        </div>
        {items.map((it, i) => (
          <div key={i} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
              <Pill color="var(--brandA)">{it.kind}</Pill>
              <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>src {it.src}</span>
              <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--viol)' }}>{it.hash}</span>
              <span style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)' }}>{it.t}</span>
            </div>
            <pre style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: 12, fontFamily: mono, fontSize: 11.5, color: 'var(--muted)', whiteSpace: 'pre-wrap', lineHeight: 1.6, overflowX: 'auto' }}>
              {it.body}
            </pre>
          </div>
        ))}
      </div>
    </Overlay>
  )
}

// ---------- Report preview ----------
function ReportModal() {
  const s = useStore()
  const kind = s.reportModal
  if (!kind) return null
  const eng = s.engagements.find((e) => e.id === s.activeEngId)
  const F = s.findings
  return (
    <Overlay onClose={s.closeModal} width={760}>
      <ModalHead title={kind} sub={`${eng?.id} · ${eng?.title}`} onClose={s.closeModal} />
      <div style={{ padding: 24 }}>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20 }}>Executive summary</h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8, lineHeight: 1.6 }}>
          The authorised assessment identified {F.filter((f) => f.sev === 'Critical').length} critical and{' '}
          {F.filter((f) => f.sev === 'High').length} high-severity findings. Controls held throughout — no production impact,
          no scope breaches. All testing was bounded by the RoE window and recorded to an immutable audit trail.
        </p>
        <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginTop: 20 }}>Findings</h3>
        <div style={{ marginTop: 8 }}>
          {F.map((f) => (
            <div key={f.id} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--line)', fontSize: 12.5 }}>
              <span style={{ fontFamily: mono, color: 'var(--faint)', width: 56 }}>{f.id}</span>
              <span style={{ flex: 1 }}>{f.title}</span>
              <span style={{ fontFamily: mono, fontSize: 11 }}>{f.sev}</span>
            </div>
          ))}
        </div>
        <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, marginTop: 20 }}>Evidence appendix</h3>
        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>All artifacts hashed (sha256) and preserved WORM. Full appendix attached on export.</p>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <Btn variant="primary" onClick={() => s.saveReportVersion(kind)}>
            Save version
          </Btn>
          <Btn onClick={() => window.print()}>Export PDF</Btn>
        </div>
      </div>
    </Overlay>
  )
}

// ---------- New target / intent ----------
function TargetModal() {
  const s = useStore()
  const d = s.targetDraft
  if (!d) return null
  const opt = (label: string, field: keyof typeof d, options: string[]) => (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map((o) => {
          const on = d[field] === o
          const danger = o === 'Exploit validation' || o === 'Privilege escalation' || o === 'Internal network'
          return (
            <button
              key={o}
              className="zbtn"
              onClick={() => s.setTargetField(field, o)}
              style={{
                border: `1px solid ${on ? 'transparent' : 'var(--line)'}`,
                borderRadius: 9,
                padding: '8px 13px',
                cursor: 'pointer',
                fontSize: 12.5,
                background: on ? (danger ? 'var(--grad-hot)' : 'var(--grad)') : 'var(--chip)',
                color: on ? '#fff' : danger ? 'var(--accent)' : 'var(--muted)',
              }}
            >
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
  return (
    <Overlay onClose={s.closeModal}>
      <ModalHead title="New target / ActionIntent" sub="Zeus infers the tool, class, risk and four-eyes requirement — then policy decides." onClose={s.closeModal} />
      <div style={{ padding: 20 }}>
        {opt('Perspective', 'perspective', ['External', 'Internal network'])}
        {opt('Asset type', 'assetType', ['Database', 'IIS / Website', 'Server / Host', 'Application server', 'Network range'])}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>Target host / URL</div>
          <input
            value={d.name}
            onChange={(e) => s.setTargetField('name', e.target.value)}
            placeholder="e.g. staging.shop.biltema.com"
            style={{ width: '100%', background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 14px', color: 'var(--text)', fontFamily: mono, fontSize: 13 }}
          />
        </div>
        {opt('Objective', 'objective', ['Discovery', 'Vulnerability scan', 'Config review', 'Exploit validation', 'Privilege escalation'])}
        {opt('Credential context', 'authContext', ['Unauthenticated', 'Authenticated', 'Privileged'])}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn onClick={s.closeModal}>Cancel</Btn>
          <Btn variant="primary" onClick={s.createTarget}>
            Propose intent →
          </Btn>
        </div>
      </div>
    </Overlay>
  )
}

// ---------- Dark-web monitor config ----------
function DwCfgModal() {
  const s = useStore()
  const d = s.dwCfg
  if (!d) return null
  return (
    <Overlay onClose={s.closeModal}>
      <ModalHead title="Schedule dark-web check" sub="Routes to read-only connector APIs + Cohere correlation. Never a Kali runner." onClose={s.closeModal} />
      <div style={{ padding: 20 }}>
        <FieldInput label="What to monitor" value={d.name} onChange={(v) => s.setDwCfg('name', v)} placeholder="e.g. Account & credential exposure" />
        <FieldInput label="Scope selectors" value={d.scope} onChange={(v) => s.setDwCfg('scope', v)} placeholder="*@biltema.com · known aliases" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <SelectField label="Cadence" value={d.cadence} options={['Every 6h', 'Every 12h', 'Daily', 'Weekly']} onChange={(v) => s.setDwCfg('cadence', v)} />
          <SelectField label="Severity" value={d.sev} options={['low', 'medium', 'high']} onChange={(v) => s.setDwCfg('sev', v)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <Btn onClick={s.closeModal}>Cancel</Btn>
          <Btn variant="primary" onClick={s.saveDwCfg}>
            Schedule monitor
          </Btn>
        </div>
      </div>
    </Overlay>
  )
}

function FieldInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ width: '100%', background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 14px', color: 'var(--text)', fontSize: 13 }}
      />
    </div>
  )
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <div>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: '100%', background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 14px', color: 'var(--text)', fontSize: 13 }}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  )
}

// ---------- New engagement wizard (4 steps) ----------
const PROFILE_OPTS = ['Web', 'API', 'Cloud/Azure', 'Network', 'Container', 'Repo', 'Mobile']
const AUTH_OPTS = ['CISO', 'Legal', 'DPO', 'Board']
function NewEngagementModal() {
  const s = useStore()
  const d = s.engDraft
  if (!d) return null
  const steps = ['Identity', 'Authority & RoE', 'Scope', 'Data & AI']
  return (
    <Overlay onClose={s.closeModal} width={720}>
      <ModalHead title="Register engagement" sub={`Step ${d.step} of 4 · ${steps[d.step - 1]}`} onClose={s.closeModal} />
      {/* step rail */}
      <div style={{ display: 'flex', gap: 6, padding: '14px 20px 0' }}>
        {steps.map((st, i) => (
          <div key={st} style={{ flex: 1 }}>
            <div style={{ height: 4, borderRadius: 3, background: i < d.step ? 'var(--grad)' : 'var(--panel2)' }} />
            <div style={{ fontFamily: mono, fontSize: 9.5, color: i + 1 === d.step ? 'var(--brandA)' : 'var(--faint)', marginTop: 6, textTransform: 'uppercase', letterSpacing: 0.6 }}>{st}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: 20 }}>
        {d.step === 1 && (
          <>
            <FieldInput label="Engagement title" value={d.title} onChange={(v) => s.setEngField('title', v)} placeholder="e.g. Checkout & Payments API — authorised assessment" />
            <FieldInput label="Client" value={d.client} onChange={(v) => s.setEngField('client', v)} />
            <MultiSelect label="Profiles" options={PROFILE_OPTS} selected={d.profiles} onToggle={(v) => s.toggleEngArr('profiles', v)} />
          </>
        )}
        {d.step === 2 && (
          <>
            <FieldInput label="Authorisation reference" value={d.authRef} onChange={(v) => s.setEngField('authRef', v)} placeholder="AUTH-2026-0xx" />
            <MultiSelect label="Authorisers (written)" options={AUTH_OPTS} selected={d.authorisers} onToggle={(v) => s.toggleEngArr('authorisers', v)} />
            <FieldInput label="Testing window" value={d.window} onChange={(v) => s.setEngField('window', v)} />
            <FieldInput label="Environment" value={d.environment} onChange={(v) => s.setEngField('environment', v)} />
            <FieldInput label="Max impact" value={d.maxImpact} onChange={(v) => s.setEngField('maxImpact', v)} />
          </>
        )}
        {d.step === 3 && (
          <>
            <DraftScope kind="inScope" label="✓ IN-SCOPE ALLOW-LIST" color="var(--ok)" items={d.inScope} />
            <div style={{ height: 14 }} />
            <DraftScope kind="exclusions" label="⊘ EXCLUSIONS" color="var(--accent)" items={d.exclusions} />
          </>
        )}
        {d.step === 4 && (
          <>
            <FieldInput label="Data classification" value={d.dataClass} onChange={(v) => s.setEngField('dataClass', v)} />
            <FieldInput label="Evidence retention" value={d.retention} onChange={(v) => s.setEngField('retention', v)} />
            <FieldInput label="Emergency contact" value={d.emergency} onChange={(v) => s.setEngField('emergency', v)} placeholder="on-call + escalation path" />
            <ToggleRow label="Enable AI provider (Cohere) for this engagement" value={d.aiProvider} onToggle={() => s.setEngField('aiProvider', !d.aiProvider)} />
            <ToggleRow label="Enable dark-web / breach monitoring" value={d.darkweb} onToggle={() => s.setEngField('darkweb', !d.darkweb)} />
            <div style={{ marginTop: 12, fontSize: 11.5, color: 'var(--muted)', background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>
              The engagement is created in <b>SCOPING</b> and remains fail-closed — no active testing is possible until the authorisation letter is signed on the Overview.
            </div>
          </>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px 20px' }}>
        <Btn onClick={d.step === 1 ? s.closeModal : s.engBack}>{d.step === 1 ? 'Cancel' : '← Back'}</Btn>
        {d.step < 4 ? (
          <Btn variant="primary" onClick={s.engNext}>
            Next →
          </Btn>
        ) : (
          <Btn variant="primary" onClick={s.createEng}>
            Create engagement
          </Btn>
        )}
      </div>
    </Overlay>
  )
}

function MultiSelect({ label, options, selected, onToggle }: { label: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {options.map((o) => {
          const on = selected.includes(o)
          return (
            <button key={o} className="zbtn" onClick={() => onToggle(o)} style={{ border: `1px solid ${on ? 'transparent' : 'var(--line)'}`, borderRadius: 9, padding: '7px 13px', cursor: 'pointer', fontSize: 12.5, background: on ? 'var(--grad)' : 'var(--chip)', color: on ? '#fff' : 'var(--muted)' }}>
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DraftScope({ kind, label, color, items }: { kind: 'inScope' | 'exclusions'; label: string; color: string; items: string[] }) {
  const s = useStore()
  return (
    <div>
      <div style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color, fontWeight: 600, marginBottom: 8 }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 9, padding: '7px 11px' }}>
            <input value={it} onChange={(e) => s.draftEditScope(kind, i, e.target.value)} style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text)', fontFamily: mono, fontSize: 12.5, outline: 'none' }} />
            <button className="zbtn" onClick={() => s.draftRemoveScope(kind, i)} style={{ border: 'none', background: 'transparent', color: 'var(--faint)', cursor: 'pointer' }}>×</button>
          </div>
        ))}
        <button className="zbtn" onClick={() => s.draftAddScope(kind)} style={{ border: '1px dashed var(--line)', background: 'transparent', borderRadius: 9, padding: '8px 11px', cursor: 'pointer', color: 'var(--muted)', fontSize: 12.5 }}>
          + Add {kind === 'inScope' ? 'in-scope target' : 'exclusion'}
        </button>
      </div>
    </div>
  )
}

function ToggleRow({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <button className="zbtn" onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', border: '1px solid var(--line)', background: 'var(--panel2)', borderRadius: 10, padding: '11px 13px', cursor: 'pointer', color: 'var(--text)', marginTop: 10, textAlign: 'left' }}>
      <span style={{ width: 38, height: 22, borderRadius: 20, background: value ? 'var(--grad)' : 'var(--chip)', position: 'relative', flexShrink: 0 }}>
        <span style={{ position: 'absolute', top: 3, left: value ? 19 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left .15s ease' }} />
      </span>
      <span style={{ fontSize: 12.5 }}>{label}</span>
    </button>
  )
}

// ---------- Command palette (Cmd-K) ----------
interface Cmd {
  label: string
  hint: string
  run: () => void
}
function CommandPalette() {
  const s = useStore()
  if (!s.searchOpen) return null
  const go = (v: ViewId) => () => {
    s.setView(v)
    s.toggleSearch()
  }
  const actions: Cmd[] = [
    { label: 'New target / intent', hint: 'action', run: () => { s.toggleSearch(); s.openTarget() } },
    { label: 'Authorise engagement', hint: 'action', run: () => { s.toggleSearch(); s.authoriseEng() } },
    { label: 'Open Kali runners', hint: 'nav', run: go('runners') },
    { label: 'Ask Copilot', hint: 'action', run: () => { s.toggleSearch(); s.toggleCopilot() } },
    { label: 'Engage kill-switch', hint: 'destructive', run: () => { s.toggleSearch(); s.killAll() } },
    { label: 'Go to Assessment Console', hint: 'nav', run: go('console') },
    { label: 'Go to Findings & Evidence', hint: 'nav', run: go('findings') },
    { label: 'Go to Approvals & Policy', hint: 'nav', run: go('approvals') },
    { label: 'Go to Analytics', hint: 'nav', run: go('analytics') },
  ]
  const results: Cmd[] = [
    ...s.findings.map((f) => ({ label: f.id + ' · ' + f.title, hint: 'finding', run: () => { s.toggleSearch(); s.openFinding(f.id) } })),
    ...s.threats.map((t) => ({ label: t.id + ' · ' + t.title, hint: 'threat', run: go('threats') })),
    ...s.jobs.map((j) => ({ label: j.id + ' · ' + j.obj, hint: 'intent', run: go('console') })),
  ]
  const q = s.searchQ.toLowerCase()
  const filtered = [...actions, ...results].filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.includes(q)).slice(0, 12)

  return (
    <div className="zov" onClick={s.toggleSearch} style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,20,.55)', backdropFilter: 'blur(3px)', display: 'flex', justifyContent: 'center', paddingTop: '12vh', zIndex: 70 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 620, maxWidth: '92vw', background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 14, boxShadow: 'var(--shadow)', overflow: 'hidden', animation: 'zrise .18s ease both' }}>
        <input
          autoFocus
          value={s.searchQ}
          onChange={(e) => s.setSearchQ(e.target.value)}
          placeholder="Search findings, threats, intents… or run an action"
          style={{ width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid var(--line)', padding: '16px 18px', color: 'var(--text)', fontSize: 15, outline: 'none' }}
        />
        <div style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
          {filtered.map((c, i) => (
            <button key={i} className="zbtn" onClick={c.run} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', border: 'none', background: 'transparent', borderRadius: 9, padding: '10px 12px', cursor: 'pointer', color: 'var(--text)' }}>
              <span style={{ flex: 1, fontSize: 13 }}>{c.label}</span>
              <Pill color={c.hint === 'destructive' ? 'var(--accent)' : c.hint === 'action' ? 'var(--brandA)' : 'var(--faint)'}>{c.hint}</Pill>
            </button>
          ))}
          {filtered.length === 0 && <div style={{ padding: 16, color: 'var(--faint)', fontSize: 13 }}>No matches.</div>}
        </div>
      </div>
    </div>
  )
}

// ---------- Copilot drawer ----------
function CopilotDrawer() {
  const s = useStore()
  const [q, setQ] = useState('')
  if (!s.copilotOpen) return null
  const suggestions = ['Summarise this engagement', 'Draft an exec summary', 'What should I test next?', 'Explain the governance model']
  return (
    <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 400, maxWidth: '92vw', background: 'var(--panel)', borderLeft: '1px solid var(--line)', boxShadow: 'var(--shadow)', zIndex: 65, display: 'flex', flexDirection: 'column', animation: 'zfade .18s ease both' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 18px', borderBottom: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'var(--brandA)', fontSize: 18 }}>✦</span>
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15 }}>Copilot</div>
            <div style={{ fontFamily: mono, fontSize: 9.5, color: 'var(--faint)' }}>READ-ONLY · CITED · PROPOSALS ONLY</div>
          </div>
        </div>
        <button className="zbtn" onClick={s.toggleCopilot} style={{ border: 'none', background: 'var(--chip)', borderRadius: 8, width: 30, height: 30, cursor: 'pointer', color: 'var(--muted)', fontSize: 16 }}>
          ×
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {s.copilotMsgs.length === 0 && (
          <div style={{ color: 'var(--muted)', fontSize: 12.5, lineHeight: 1.6 }}>
            I answer from live engagement state and cite my sources. I never authorise or execute — I only propose.
          </div>
        )}
        {s.copilotMsgs.map((m, i) => (
          <div key={i} style={{ marginBottom: 16 }}>
            <div style={{ background: 'var(--grad)', color: '#fff', borderRadius: '12px 12px 3px 12px', padding: '9px 12px', fontSize: 12.5, marginLeft: 40 }}>{m.q}</div>
            <div style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: '12px 12px 12px 3px', padding: '11px 13px', fontSize: 12.5, marginTop: 8, lineHeight: 1.55 }}>
              {m.a}
              <div style={{ fontFamily: mono, fontSize: 10, color: 'var(--viol)', marginTop: 8 }}>{m.cites}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ padding: 14, borderTop: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {suggestions.map((sg) => (
            <button key={sg} className="zbtn" onClick={() => s.askCopilot(sg)} style={{ border: '1px solid var(--line)', background: 'var(--chip)', borderRadius: 20, padding: '5px 11px', cursor: 'pointer', color: 'var(--muted)', fontSize: 11 }}>
              {sg}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && q.trim()) { s.askCopilot(q); setQ('') } }}
            placeholder="Ask about this engagement…"
            style={{ flex: 1, background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 12px', color: 'var(--text)', fontSize: 13 }}
          />
          <Btn variant="primary" onClick={() => { if (q.trim()) { s.askCopilot(q); setQ('') } }}>
            →
          </Btn>
        </div>
      </div>
    </div>
  )
}

// ---------- Toast ----------
function Toast() {
  const s = useStore()
  useEffect(() => {
    if (s.toast) {
      const id = setTimeout(() => s.clearToast(), 3600)
      return () => clearTimeout(id)
    }
  }, [s.toast, s])
  if (!s.toast) return null
  return (
    <div className="zov" style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12, boxShadow: 'var(--shadow)', padding: '13px 20px', fontSize: 13, zIndex: 80, color: 'var(--text)' }}>
      {s.toast}
    </div>
  )
}

export function Overlays() {
  const s = useStore()
  return (
    <>
      {s.jobModal && <JobModal />}
      {s.evidenceModal && <EvidenceModal />}
      {s.reportModal && <ReportModal />}
      {s.targetModal && <TargetModal />}
      {s.engModal && <NewEngagementModal />}
      {s.dwCfg && <DwCfgModal />}
      <CommandPalette />
      <CopilotDrawer />
      <Toast />
    </>
  )
}
