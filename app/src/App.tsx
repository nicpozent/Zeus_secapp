import { useEffect, useRef } from 'react'
import { useStore } from './store/useStore'
import { THEMES } from './theme/themes'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { Overlays } from './components/Overlays'
import type { ViewId } from './types'

import { Overview } from './views/Overview'
import { Osint } from './views/Osint'
import { ThreatModel } from './views/ThreatModel'
import { TestPlan } from './views/TestPlan'
import { Console } from './views/Console'
import { Runbooks } from './views/Runbooks'
import { Approvals, Findings, Reporting, Analytics } from './views/Govern'
import { AiAudit } from './views/Intelligence'
import { Adapters, Connectors, Runners, Settings } from './views/Platform'
import { Access } from './views/Access'
import { Engagements } from './views/Engagements'

const VIEWS: Partial<Record<ViewId, () => JSX.Element | null>> = {
  overview: Overview,
  osint: Osint,
  threats: ThreatModel,
  tests: TestPlan,
  console: Console,
  runbooks: Runbooks,
  approvals: Approvals,
  findings: Findings,
  report: Reporting,
  analytics: Analytics,
  ai: AiAudit,
  adapters: Adapters,
  connectors: Connectors,
  runners: Runners,
  settings: Settings,
  access: Access,
  engagements: Engagements,
}

export function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const theme = useStore((s) => s.theme)
  const view = useStore((s) => s.view)
  const tick = useStore((s) => s.tick)
  const toggleSearch = useStore((s) => s.toggleSearch)
  const closeAllOverlays = useStore((s) => s.closeAllOverlays)

  // apply theme variables to the app root
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const vars = THEMES[theme]
    for (const k in vars) el.style.setProperty(k, vars[k])
  }, [theme])

  // clock
  useEffect(() => {
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [tick])

  // keyboard: Esc closes overlays, Cmd/Ctrl-K toggles palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAllOverlays()
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        toggleSearch()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleSearch, closeAllOverlays])

  const ViewComp = VIEWS[view] || Overview

  return (
    <div
      ref={rootRef}
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        background: 'var(--app-bg)',
        color: 'var(--text)',
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}
    >
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <main style={{ flex: 1, padding: '28px 28px 60px' }}>
          <ViewComp />
        </main>
      </div>
      <Overlays />
    </div>
  )
}
