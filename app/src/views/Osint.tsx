import { useState } from 'react'
import { useStore } from '../store/useStore'
import { COLLECTION_FEEDS } from '../data/seed'
import { Btn, Card, mono, Pill, ViewHead } from '../components/ui'

const SEV_COLOR: Record<string, string> = { high: 'var(--accent)', medium: 'var(--warn)', low: 'var(--brandA)' }

export function Osint() {
  const s = useStore()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const osint = s.osint.filter((o) => (o.engId || 'ENG-2026-014') === s.activeEngId)

  return (
    <div data-view style={{ maxWidth: 1220, margin: '0 auto' }}>
      <ViewHead
        eyebrow="PASSIVE OSINT · EXTERNAL ATTACK SURFACE"
        title="Attack surface & provenance"
        sub="Collected from approved public sources without direct target probing. Every entity carries provenance and a scope decision; untrusted content stays data — it cannot issue instructions."
      />

      {/* collection feeds */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>
          COLLECTION FEEDS · HOW THE SURFACE IS BUILT
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8, lineHeight: 1.5 }}>
          Versioned, allow-listed source adapters pull from approved public sources on a schedule and normalise each result
          into an observation tagged with its origin and a confidence score. No adapter probes a target directly — provenance
          travels with every entity.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 14 }}>
          {COLLECTION_FEEDS.map((f) => (
            <div key={f.name} style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 10, padding: '11px 13px' }}>
              <div style={{ fontFamily: mono, fontSize: 13, fontWeight: 600 }}>{f.name}</div>
              <div style={{ fontFamily: mono, fontSize: 10.5, color: 'var(--faint)', marginTop: 4 }}>{f.sub}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* dark web monitoring */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>
            ◎ DARK WEB & BREACH MONITORING · SCHEDULED
          </div>
          <Btn onClick={s.openDwCfg}>+ Schedule check</Btn>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8 }}>
          Continuous passive monitoring for exposed accounts, leaked passwords, company information and infrastructure-compromise
          chatter across breach corpora, paste sites, forums and ransomware leak sites.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
          {s.darkweb.map((d) => (
            <div key={d.id} style={{ background: 'var(--panel2)', border: '1px solid var(--line)', borderRadius: 12, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{d.name}</div>
                <span
                  style={{ width: 9, height: 9, borderRadius: '50%', background: d.status === 'Active' ? 'var(--ok)' : 'var(--faint)', marginTop: 4 }}
                />
              </div>
              <div style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--muted)', marginTop: 8 }}>{d.scope}</div>
              <div style={{ fontFamily: mono, fontSize: 11, color: 'var(--faint)', marginTop: 8, display: 'flex', gap: 12 }}>
                <span>⟳ {d.cadence}</span>
                <span>last {d.last}</span>
                <span style={{ color: d.hits ? SEV_COLOR[d.sev] : 'var(--faint)', fontWeight: 700 }}>{d.hits} hits</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <Btn variant="soft" style={{ flex: 1, textAlign: 'center' }} onClick={() => s.runDW(d.id)}>
                  Run now
                </Btn>
                <Btn onClick={() => s.toggleDW(d.id)}>{d.status === 'Active' ? 'Pause' : 'Resume'}</Btn>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* dark web investigation */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600 }}>
          ◎ DARK-WEB INVESTIGATION · COHERE-CORRELATED
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 8 }}>
          Query a company, domain or asset. Zeus pulls passive breach-corpus / paste / forum / leak-site signals and Cohere
          correlates &amp; summarises the exposure of accounts, emails, passwords and assets — read-only OSINT, never intrusion.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. biltema.com"
            style={{
              flex: 1,
              background: 'var(--panel2)',
              border: '1px solid var(--line)',
              borderRadius: 10,
              padding: '11px 14px',
              color: 'var(--text)',
              fontFamily: mono,
              fontSize: 13,
            }}
          />
          <Btn
            variant="primary"
            onClick={() =>
              setResult(
                `Cohere correlation for "${query || 'biltema.com'}": 12 employee emails found in third-party breach corpora (awareness only); 3 leaked credential pairs on combolists (medium); 1 exposed asset bucket (biltema-assets) pending owner confirmation. No active intrusion performed — all signals from read-only connector APIs.`,
              )
            }
          >
            Investigate with Cohere →
          </Btn>
        </div>
        {result && (
          <div style={{ marginTop: 14, background: 'var(--panel2)', border: '1px solid color-mix(in srgb, var(--viol) 35%, var(--line))', borderRadius: 10, padding: 14, fontSize: 13, lineHeight: 1.6 }}>
            <Pill color="var(--viol)" style={{ marginBottom: 8, display: 'inline-block' }}>
              ✦ COHERE
            </Pill>
            <div>{result}</div>
          </div>
        )}
      </Card>

      {/* discovered entities */}
      <Card>
        <div style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: 1.2, color: 'var(--faint)', fontWeight: 600, marginBottom: 12 }}>
          DISCOVERED ENTITIES · PROVENANCE & SCOPE
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              {['ENTITY', 'TYPE', 'SOURCE / PROVENANCE', 'CONFIDENCE', 'NOTE', 'SCOPE'].map((h) => (
                <th key={h} style={{ fontFamily: mono, fontSize: 9.5, letterSpacing: 1, color: 'var(--faint)', fontWeight: 600, padding: '8px 10px', borderBottom: '1px solid var(--line)' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {osint.map((o) => (
              <tr key={o.id}>
                <td style={{ fontFamily: mono, fontSize: 12.5, fontWeight: 600, padding: '12px 10px', borderBottom: '1px solid var(--line)' }}>{o.entity}</td>
                <td style={{ fontSize: 12.5, color: 'var(--muted)', padding: '12px 10px', borderBottom: '1px solid var(--line)' }}>{o.type}</td>
                <td style={{ fontFamily: mono, fontSize: 12, color: 'var(--muted)', padding: '12px 10px', borderBottom: '1px solid var(--line)' }}>{o.src}</td>
                <td style={{ padding: '12px 10px', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontFamily: mono, fontSize: 11.5, fontWeight: 700, color: o.conf === 'Confirmed' ? 'var(--ok)' : 'var(--warn)' }}>{o.conf}</span>
                </td>
                <td style={{ fontSize: 12, color: 'var(--muted)', padding: '12px 10px', borderBottom: '1px solid var(--line)', maxWidth: 260 }}>{o.note}</td>
                <td style={{ padding: '12px 10px', borderBottom: '1px solid var(--line)' }}>
                  <Pill color={o.inScope ? 'var(--ok)' : 'var(--accent)'}>{o.inScope ? 'IN SCOPE' : 'EXCLUDED'}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
