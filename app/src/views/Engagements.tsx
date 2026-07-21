import { useStore } from '../store/useStore'
import { Btn, Card, mono, Pill, ViewHead } from '../components/ui'

export function Engagements() {
  const s = useStore()
  const canManage = s.role === 'admin'

  return (
    <div data-view style={{ maxWidth: 1120, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <ViewHead
          eyebrow="ENGAGEMENTS · REGISTER"
          title="Engagements"
          sub="Every engagement is a bounded authorisation context. Switching filters all content; a new engagement starts in SCOPING and fail-closed until its authorisation letter is signed."
        />
        {s.role !== 'stakeholder' && (
          <Btn variant="primary" style={{ marginTop: 8 }} onClick={s.openNewEng}>
            + Register engagement
          </Btn>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {s.engagements.map((e) => {
          const activeSel = e.id === s.activeEngId
          return (
            <Card key={e.id} style={{ opacity: e.archived ? 0.55 : 1, borderColor: activeSel ? 'var(--brandA)' : 'var(--line)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--faint)' }}>{e.id}</span>
                    <Pill color={e.status === 'ACTIVE' ? 'var(--ok)' : 'var(--warn)'}>{e.status}</Pill>
                    {e.authorised ? <Pill color="var(--ok)">authorised</Pill> : <Pill color="var(--accent)">fail-closed</Pill>}
                    {e.archived && <Pill>archived</Pill>}
                    {activeSel && <Pill color="var(--brandA)">active</Pill>}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8 }}>{e.title}</div>
                  <div style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--muted)', marginTop: 6 }}>
                    {e.client || '—'} · {e.inScope.length} in-scope · {e.exclusions.length} excluded
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {!activeSel && <Btn onClick={() => s.switchEng(e.id)}>Open</Btn>}
                  {canManage && (
                    <>
                      <Btn onClick={() => s.dupEng(e.id)}>Duplicate</Btn>
                      <Btn onClick={() => s.archiveEng(e.id)}>{e.archived ? 'Unarchive' : 'Archive'}</Btn>
                      <Btn variant="hot" onClick={() => s.deleteEng(e.id)}>
                        Delete
                      </Btn>
                    </>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
