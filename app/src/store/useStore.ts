import { create } from 'zustand'
import type {
  Adapter,
  AuditEvent,
  CapabilityRequest,
  Connector,
  CopilotMessage,
  DarkwebMonitor,
  DfdNode,
  Engagement,
  EntraPrincipal,
  EvidenceItem,
  Finding,
  Job,
  OsintEntity,
  PolicyRule,
  RemediationState,
  ReportVersion,
  Risk,
  RoleId,
  Runbook,
  Runner,
  Settings,
  Stage,
  TestCase,
  ThemeId,
  Threat,
  ViewId,
} from '../types'
import { CAPS, PERSON_BY_ROLE, PERSONAS, STAGE_META, STAGE_ORDER } from '../data/constants'
import * as seed from '../data/seed'
import { scopeMatch } from '../lib/scope'
import { inferTool } from '../lib/infer'
import { auditHash, initials, now, uid } from '../lib/util'
import { api, liveMode, type ServerIntent } from '../api/client'

export interface TargetDraft {
  perspective: string
  assetType: string
  name: string
  objective: string
  authContext: string
}

export interface DwCfgDraft {
  name: string
  scope: string
  cadence: string
  sev: string
}

export interface EngDraft {
  step: number
  title: string
  client: string
  profiles: string[]
  authRef: string
  authorisers: string[]
  environment: string
  window: string
  emergency: string
  inScope: string[]
  exclusions: string[]
  maxImpact: string
  rateLimit: string
  dataClass: string
  retention: string
  aiProvider: boolean
  darkweb: boolean
}

export interface ZeusState {
  // ui
  view: ViewId
  theme: ThemeId
  hero: 'a' | 'b'
  role: RoleId
  clock: string
  tenant: string
  findFilter: string
  strideInput: string
  toast: string | null
  entraSync: string | null

  // overlays
  searchOpen: boolean
  searchQ: string
  copilotOpen: boolean
  copilotMsgs: CopilotMessage[]
  jobModal: string | null
  evidenceModal: string | null
  reportModal: string | null
  targetModal: boolean
  targetDraft: TargetDraft | null
  dwCfg: DwCfgDraft | null
  engModal: boolean
  engDraft: EngDraft | null
  notifMenu: boolean
  engMenu: boolean
  tenantMenu: boolean
  roleMenu: boolean

  // data
  engagements: Engagement[]
  activeEngId: string | null
  jobs: Job[]
  findings: Finding[]
  osint: OsintEntity[]
  threats: Threat[]
  tests: TestCase[]
  policy: PolicyRule[]
  audit: AuditEvent[]
  darkweb: DarkwebMonitor[]
  entra: EntraPrincipal[]
  capRequests: CapabilityRequest[]
  grants: Record<string, boolean>
  evidence: Record<string, EvidenceItem[]>
  runbooks: Runbook[]
  dfd: DfdNode[]
  adapters: Adapter[]
  runners: Runner[]
  connectors: Connector[]
  settings: Settings
  reportVersions: ReportVersion[]
  readNotifs: Record<string, boolean>

  // actions
  setView: (v: ViewId) => void
  setTheme: (t: ThemeId) => void
  setHero: (h: 'a' | 'b') => void
  tick: () => void
  closeAllOverlays: () => void

  switchRole: (id: RoleId) => void
  toggleRoleMenu: () => void
  setEntraRole: (id: string) => void
  syncEntra: () => void

  switchEng: (id: string) => void
  toggleEngMenu: () => void
  openNewEng: () => void
  setEngField: (f: keyof EngDraft, v: string | boolean) => void
  setStep: (n: number) => void
  engNext: () => void
  engBack: () => void
  toggleEngArr: (f: 'profiles' | 'authorisers', v: string) => void
  draftAddScope: (k: 'inScope' | 'exclusions') => void
  draftEditScope: (k: 'inScope' | 'exclusions', i: number, v: string) => void
  draftRemoveScope: (k: 'inScope' | 'exclusions', i: number) => void
  createEng: () => void
  dupEng: (id: string) => void
  archiveEng: (id: string) => void
  deleteEng: (id: string) => void
  authoriseEng: () => void
  setActiveEng: (f: keyof Engagement, v: string) => void
  setActiveRoe: (k: string, v: string) => void
  addScope: (kind: 'inScope' | 'exclusions') => void
  editScope: (kind: 'inScope' | 'exclusions', i: number, v: string) => void
  removeScope: (kind: 'inScope' | 'exclusions', i: number) => void

  openTarget: () => void
  setTargetField: (f: keyof TargetDraft, v: string) => void
  createTarget: () => void
  closeModal: () => void
  openJob: (id: string) => void
  advanceJob: (id: string) => void
  approveJob: (id: string) => void
  denyJob: (id: string) => void
  delegateApproval: (id: string) => void

  requestCap: (cap: string) => void
  grantCap: (id: string) => void
  denyCap: (id: string) => void

  validateFinding: (id: string) => void
  advRemed: (id: string) => void
  setFindFilter: (k: string) => void
  openFinding: (id: string) => void

  genStride: () => void
  setStride: (v: string) => void
  addThreat: () => void
  editThreat: (id: string, f: keyof Threat, v: string) => void
  deriveTest: (tid: string) => void
  addDfd: () => void
  editDfd: (i: number, name: string) => void

  toggleAdapter: (id: string) => void
  toggleConnector: (id: string) => void
  killRunner: (id: string) => void
  killAll: () => void

  setSetting: (f: keyof Settings, v: string) => void
  setConnKey: (id: string, v: string) => void
  saveSettings: () => void

  toggleCopilot: () => void
  askCopilot: (q: string) => void

  addDW: () => void
  openDwCfg: () => void
  setDwCfg: (f: keyof DwCfgDraft, v: string) => void
  saveDwCfg: () => void
  toggleDW: (id: string) => void
  runDW: (id: string) => void

  toggleRunStep: (rid: string, i: number) => void
  attachRunbook: (rid: string) => void

  openReport: (kind: string) => void
  saveReportVersion: (kind: string) => void

  toggleSearch: () => void
  setSearchQ: (v: string) => void
  setTenant: (t: string) => void
  toggleTenantMenu: () => void
  toggleNotif: () => void
  readNotif: (key: string, view?: ViewId) => void
  markAllRead: () => void
  sendTeams: () => void
  clearToast: () => void
}

const push = <T>(list: T[], entry: T): T[] => [entry, ...list]

export const useStore = create<ZeusState>((set) => ({
  // ui defaults
  view: 'overview',
  theme: 'command',
  hero: 'a',
  role: 'pentester',
  clock: '',
  tenant: 'Birgma Group',
  findFilter: 'All',
  strideInput: '',
  toast: null,
  entraSync: null,

  searchOpen: false,
  searchQ: '',
  copilotOpen: false,
  copilotMsgs: [],
  jobModal: null,
  evidenceModal: null,
  reportModal: null,
  targetModal: false,
  targetDraft: null,
  dwCfg: null,
  engModal: false,
  engDraft: null,
  notifMenu: false,
  engMenu: false,
  tenantMenu: false,
  roleMenu: false,

  // seed data
  engagements: [seed.SEED_ENGAGEMENT],
  activeEngId: seed.SEED_ENGAGEMENT.id,
  jobs: seed.seedJobs(),
  findings: seed.seedFindings(),
  osint: seed.seedOsint(),
  threats: seed.seedThreats(),
  tests: seed.seedTests(),
  policy: seed.seedPolicy(),
  audit: seed.seedAudit(),
  darkweb: seed.seedDarkweb(),
  entra: seed.seedEntra(),
  capRequests: seed.seedCapReq(),
  grants: {},
  evidence: seed.seedEvidence(),
  runbooks: seed.seedRunbooks(),
  dfd: seed.seedDfd(),
  adapters: seed.seedAdapters(),
  runners: seed.seedRunners(),
  connectors: seed.seedConnectors(),
  settings: seed.seedSettings(),
  reportVersions: seed.seedReportVersions(),
  readNotifs: {},

  // ---- ui ----
  setView: (v) => set({ view: v }),
  setTheme: (t) => set({ theme: t }),
  setHero: (h) => set({ hero: h }),
  tick: () => set({ clock: new Date().toTimeString().slice(0, 8) + ' CET' }),
  closeAllOverlays: () =>
    set({
      searchOpen: false,
      targetModal: false,
      jobModal: null,
      evidenceModal: null,
      reportModal: null,
      dwCfg: null,
      engModal: false,
      copilotOpen: false,
      engMenu: false,
      tenantMenu: false,
      roleMenu: false,
      notifMenu: false,
    }),

  // ---- role / entra ----
  switchRole: (id) =>
    set((s) => {
      const caps = CAPS[id]
      const view = caps.views.indexOf(s.view) >= 0 ? s.view : caps.views[0]
      return { role: id, roleMenu: false, view }
    }),
  toggleRoleMenu: () => set((s) => ({ roleMenu: !s.roleMenu })),
  setEntraRole: (id) =>
    set((s) => {
      const order: RoleId[] = ['pentester', 'hacker', 'admin', 'stakeholder']
      return {
        entra: s.entra.map((u) =>
          u.id !== id ? u : { ...u, appRole: order[(order.indexOf(u.appRole) + 1) % order.length] },
        ),
      }
    }),
  syncEntra: () =>
    set((s) => ({
      entraSync: 'Entra ID sync complete just now · 7 principals · 0 changes.',
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'ENTRA_SYNC',
        detail: 'Synced principals & app-role assignments from Enterprise Application',
        hash: auditHash(),
      }),
    })),

  // ---- engagements ----
  switchEng: (id) => set({ activeEngId: id, engMenu: false, view: 'overview' }),
  toggleEngMenu: () => set((s) => ({ engMenu: !s.engMenu })),
  openNewEng: () =>
    set({
      engMenu: false,
      engModal: true,
      engDraft: {
        step: 1,
        title: '',
        client: 'Biltema',
        profiles: ['Web', 'API'],
        authRef: '',
        authorisers: ['CISO', 'Legal'],
        environment: 'Staging + prod (read-only)',
        window: 'Mon–Thu 20:00–02:00 CET',
        emergency: '',
        inScope: [],
        exclusions: ['production systems', 'No DoS · no data exfil · no persistence'],
        maxImpact: 'Low-impact active',
        rateLimit: '10 req/s per tool class',
        dataClass: 'Confidential',
        retention: 'Evidence 180d · encrypted',
        aiProvider: true,
        darkweb: true,
      },
    }),
  setEngField: (f, v) => set((s) => ({ engDraft: { ...(s.engDraft as EngDraft), [f]: v } })),
  setStep: (n) => set((s) => ({ engDraft: { ...(s.engDraft as EngDraft), step: n } })),
  engNext: () => set((s) => ({ engDraft: { ...(s.engDraft as EngDraft), step: Math.min(4, (s.engDraft?.step || 1) + 1) } })),
  engBack: () => set((s) => ({ engDraft: { ...(s.engDraft as EngDraft), step: Math.max(1, (s.engDraft?.step || 1) - 1) } })),
  toggleEngArr: (f, v) =>
    set((s) => {
      const arr = s.engDraft?.[f] || []
      const has = arr.includes(v)
      return { engDraft: { ...(s.engDraft as EngDraft), [f]: has ? arr.filter((x) => x !== v) : [...arr, v] } }
    }),
  draftAddScope: (k) =>
    set((s) => ({
      engDraft: { ...(s.engDraft as EngDraft), [k]: [...(s.engDraft?.[k] || []), k === 'inScope' ? 'host.biltema.com' : 'new exclusion'] },
    })),
  draftEditScope: (k, i, v) =>
    set((s) => {
      const a = [...(s.engDraft?.[k] || [])]
      a[i] = v
      return { engDraft: { ...(s.engDraft as EngDraft), [k]: a } }
    }),
  draftRemoveScope: (k, i) =>
    set((s) => ({ engDraft: { ...(s.engDraft as EngDraft), [k]: (s.engDraft?.[k] || []).filter((_, j) => j !== i) } })),
  createEng: () =>
    set((s) => {
      const d = s.engDraft
      if (!d) return {}
      const num = Math.max(...s.engagements.map((e) => parseInt(e.id.split('-')[2], 10))) + 1
      const id = 'ENG-2026-' + String(num).padStart(3, '0')
      const inScope = (d.inScope || []).filter(Boolean)
      const exclusions = (d.exclusions || []).filter(Boolean)
      const eng: Engagement = {
        id,
        title: d.title || 'Untitled engagement',
        client: d.client || '—',
        target: inScope.join(' · ') || '—',
        status: 'SCOPING',
        authorised: false,
        authRef: (d.authRef || 'AUTH-' + id.slice(4)) + ' (pending signature)',
        inScope,
        exclusions,
        profiles: d.profiles,
        environment: d.environment,
        maxImpact: d.maxImpact,
        dataClass: d.dataClass,
        retention: d.retention,
        emergency: d.emergency,
        aiProvider: d.aiProvider,
        fresh: true,
        roe: {
          AUTHORITY: (d.authorisers || ['CISO']).join(' + ') + ' · pending',
          WINDOW: d.window || 'TBD',
          ENVIRONMENT: d.environment || 'Staging',
          PROFILE: (d.profiles || []).join(' · ') || '—',
          'MAX IMPACT': d.maxImpact || '—',
          EXCLUSIONS: exclusions[0] || 'No DoS · no data exfil',
          'DATA CLASS': d.dataClass || '—',
          RETENTION: d.retention || 'Evidence 180d · encrypted',
        },
      }
      const firstJob: Job = {
        id: 'AI-3001',
        tool: 'httpx',
        klass: 'passive',
        obj: 'Enumerate live hosts across newly approved scope',
        target: inScope[0] || 'approved list',
        risk: 'low',
        stage: 'proposed',
        params: '{ ports:[80,443], rate:"20/s", follow_redirects:false }',
        proposer: 'Cohere gateway',
        by: null,
        engId: id,
      }
      let dw = s.darkweb
      if (d.darkweb) {
        dw = [
          { id: uid('dw'), name: 'Account & credential exposure · ' + (d.client || 'client'), scope: '*@biltema.com · *@birgma.com', cadence: 'Every 6h', status: 'Active', last: '—', hits: 0, sev: 'medium' },
          ...dw,
        ]
      }
      return {
        engagements: [...s.engagements, eng],
        activeEngId: id,
        view: 'overview',
        engModal: false,
        engDraft: null,
        jobs: [firstJob, ...s.jobs],
        darkweb: dw,
        audit: push(s.audit, {
          t: now(),
          actor: 'A. Svensson',
          action: 'ENGAGEMENT_CREATED',
          detail: id + ' created — ' + eng.title + '; RoE draft, awaiting authorisation',
          hash: auditHash(),
        }),
      }
    }),
  dupEng: (id) =>
    set((s) => {
      const src = s.engagements.find((e) => e.id === id)
      if (!src) return {}
      const num = Math.max(...s.engagements.map((e) => parseInt(e.id.split('-')[2], 10))) + 1
      const nid = 'ENG-2026-' + String(num).padStart(3, '0')
      const copy: Engagement = {
        ...JSON.parse(JSON.stringify(src)),
        id: nid,
        title: src.title.replace(/ \(copy\)$/, '') + ' (copy)',
        authorised: false,
        fresh: true,
        status: 'SCOPING',
        roe: { ...src.roe, AUTHORITY: 'Pending · CISO + Legal' },
      }
      return {
        engagements: [...s.engagements, copy],
        activeEngId: nid,
        view: 'overview',
        audit: push(s.audit, { t: now(), actor: 'A. Svensson', action: 'ENGAGEMENT_CREATED', detail: nid + ' duplicated from ' + id, hash: auditHash() }),
      }
    }),
  archiveEng: (id) =>
    set((s) => ({
      engagements: s.engagements.map((e) => (e.id === id ? { ...e, archived: !e.archived } : e)),
      audit: push(s.audit, { t: now(), actor: 'A. Svensson', action: 'ENGAGEMENT_ARCHIVED', detail: id + ' archive toggled', hash: auditHash() }),
    })),
  deleteEng: (id) =>
    set((s) => {
      const engagements = s.engagements.filter((e) => e.id !== id)
      const activeEngId = s.activeEngId === id ? engagements[0]?.id || null : s.activeEngId
      return { engagements, activeEngId }
    }),
  authoriseEng: () =>
    set((s) => ({
      engagements: s.engagements.map((e) =>
        e.id === s.activeEngId
          ? { ...e, authorised: true, fresh: false, status: 'ACTIVE', roe: { ...e.roe, AUTHORITY: 'Written · CISO + Legal' } }
          : e,
      ),
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'ENGAGEMENT_AUTHORISED',
        detail: s.activeEngId + ' — authorisation signed; active testing unlocked',
        hash: auditHash(),
      }),
    })),
  setActiveEng: (f, v) =>
    set((s) => ({
      engagements: s.engagements.map((e) => (e.id === s.activeEngId ? { ...e, [f]: v } : e)),
    })),
  setActiveRoe: (k, v) =>
    set((s) => ({
      engagements: s.engagements.map((e) =>
        e.id === s.activeEngId ? { ...e, roe: { ...e.roe, [k]: v } } : e,
      ),
    })),
  addScope: (kind) =>
    set((s) => ({
      engagements: s.engagements.map((e) =>
        e.id === s.activeEngId
          ? { ...e, [kind]: [...(e[kind] || []), kind === 'inScope' ? 'new-host.biltema.com' : 'new exclusion'] }
          : e,
      ),
    })),
  editScope: (kind, i, v) =>
    set((s) => ({
      engagements: s.engagements.map((e) => {
        if (e.id !== s.activeEngId) return e
        const arr = [...(e[kind] || [])]
        arr[i] = v
        return { ...e, [kind]: arr }
      }),
    })),
  removeScope: (kind, i) =>
    set((s) => ({
      engagements: s.engagements.map((e) => {
        if (e.id !== s.activeEngId) return e
        return { ...e, [kind]: (e[kind] || []).filter((_, j) => j !== i) }
      }),
    })),

  // ---- targeting / console pipeline ----
  openTarget: () =>
    set({
      targetModal: true,
      targetDraft: {
        perspective: 'External',
        assetType: 'IIS / Website',
        name: '',
        objective: 'Vulnerability scan',
        authContext: 'Unauthenticated',
      },
    }),
  setTargetField: (f, v) => set((s) => ({ targetDraft: { ...(s.targetDraft as TargetDraft), [f]: v } })),
  createTarget: () => {
    // Live mode: the server's deterministic policy is the authority.
    if (liveMode()) {
      liveCreateTarget()
      return
    }
    set((s) => {
      const d = s.targetDraft
      if (!d) return {}
      const grants = s.grants || {}
      const inf = inferTool(d.assetType, d.objective)
      const internal = d.perspective === 'Internal network'
      const id = 'AI-' + (3100 + nextTc())
      let stage: Stage = 'proposed'
      let denyReason = ''
      const engRec = s.engagements.find((e) => e.id === s.activeEngId)
      const inScope = scopeMatch(d.name, engRec?.inScope)
      if (!engRec?.authorised) {
        stage = 'denied'
        denyReason =
          'Engagement is not authorised — sign the authorisation letter (Overview) before any active testing. Fail-closed.'
      } else if (!inScope && d.objective !== 'Discovery') {
        stage = 'denied'
        denyReason =
          'POL-01 — target does not resolve to the engagement scope allow-list. Add it to scope with authorisation, or correct the target.'
      } else if (internal && !grants['Internal-network testing']) {
        stage = 'denied'
        denyReason =
          'POL — internal-network testing capability is not granted for your role. An ephemeral internal runner is provisioned only after grant. Request it in Access & Roles.'
      } else if (d.objective === 'Privilege escalation' && !grants['Privilege escalation']) {
        stage = 'denied'
        denyReason =
          'POL-03 — privilege escalation is exploit-class and not granted for your role. Requires a granted capability, four-eyes approval and an active window.'
      } else if (
        d.objective === 'Exploit validation' &&
        !grants['Exploit validation'] &&
        s.role === 'pentester'
      ) {
        stage = 'denied'
        denyReason =
          'POL-03 — exploit validation not granted for the Pentester role. Request the capability or route to an Ethical Hacker.'
      }
      const job: Job = {
        id,
        tool: inf.tool,
        klass: inf.klass,
        obj: d.objective + ' · ' + d.assetType + (d.name ? ' (' + d.name + ')' : ''),
        target: (internal ? '[internal] ' : '[external] ') + (d.name || d.assetType),
        risk: inf.risk as Risk,
        stage,
        fourEyes: inf.four,
        internal,
        denyReason,
        params:
          '{ perspective:"' +
          d.perspective +
          '", asset_type:"' +
          d.assetType +
          '", target:"' +
          (d.name || '—') +
          '", auth:"' +
          d.authContext +
          '", scope_verified:true }',
        proposer: 'Cohere gateway',
        by: null,
        engId: s.activeEngId || undefined,
        attack: inf.four ? 'TA0001 Initial Access · T1190' : 'TA0007 Discovery · T1046',
      }
      const ev: AuditEvent = {
        t: now(),
        actor: PERSON_BY_ROLE[s.role].name,
        action: stage === 'denied' ? 'JOB_DENIED' : 'INTENT_PROPOSED',
        detail: id + ' ' + inf.tool + ' · ' + d.objective + ' (' + d.perspective + ') → ' + d.assetType,
        hash: auditHash(),
      }
      return {
        jobs: [job, ...s.jobs],
        view: 'console',
        targetModal: false,
        targetDraft: null,
        audit: push(s.audit, ev),
      }
    })
  },
  closeModal: () =>
    set({ jobModal: null, targetModal: false, evidenceModal: null, reportModal: null, dwCfg: null, engModal: false, engDraft: null }),
  openJob: (id) => set({ jobModal: id }),
  advanceJob: (id) =>
    set((s) => {
      const j = s.jobs.find((x) => x.id === id)
      if (!j || j.stage === 'denied') return {}
      const i = STAGE_ORDER.indexOf(j.stage)
      if (i < 0 || i >= STAGE_ORDER.length - 1) return {}
      if (j.stage === 'approval' && j.fourEyes) return {} // must be approved in Approvals view
      const next = STAGE_ORDER[i + 1]
      const ev: AuditEvent = {
        t: now(),
        actor: 'A. Svensson',
        action: 'JOB_ADVANCED',
        detail: j.id + ' ' + j.tool + ' → ' + STAGE_META[next].label,
        hash: auditHash(),
      }
      return { jobs: s.jobs.map((x) => (x.id === id ? { ...x, stage: next } : x)), audit: push(s.audit, ev) }
    }),
  approveJob: (id) =>
    set((s) => {
      const j = s.jobs.find((x) => x.id === id)
      if (!j) return {}
      const ev: AuditEvent = {
        t: now(),
        actor: 'M. Keller',
        action: 'JOB_APPROVED',
        detail: j.id + ' ' + j.tool + ' four-eyes approved → JobManifest signed',
        hash: auditHash(),
      }
      return {
        jobs: s.jobs.map((x) => (x.id === id ? { ...x, stage: 'manifest' as Stage, by: 'M. Keller (4-eyes)' } : x)),
        audit: push(s.audit, ev),
      }
    }),
  denyJob: (id) =>
    set((s) => {
      const j = s.jobs.find((x) => x.id === id)
      if (!j) return {}
      const ev: AuditEvent = {
        t: now(),
        actor: 'M. Keller',
        action: 'JOB_DENIED',
        detail: j.id + ' ' + j.tool + ' denied by reviewer',
        hash: auditHash(),
      }
      return {
        jobs: s.jobs.map((x) =>
          x.id === id
            ? { ...x, stage: 'denied' as Stage, denyReason: 'Denied by reviewer — insufficient justification for exploit-class action.' }
            : x,
        ),
        audit: push(s.audit, ev),
      }
    }),
  delegateApproval: (id) =>
    set((s) => ({
      jobs: s.jobs.map((j) => (j.id === id ? { ...j, delegatedTo: 'M. Keller' } : j)),
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'APPROVAL_DELEGATED',
        detail: id + ' approval delegated to M. Keller',
        hash: auditHash(),
      }),
    })),

  // ---- capabilities ----
  requestCap: (cap) =>
    set((s) => {
      if ((s.capRequests || []).some((r) => r.cap === cap && r.status === 'Pending')) return {}
      const persona = PERSONAS.find((p) => p.id === (s.role || 'pentester'))!
      const person = PERSON_BY_ROLE[s.role || 'pentester']
      const r: CapabilityRequest = {
        id: uid('CR'),
        role: persona.name,
        by: person.name,
        cap,
        reason: 'Requested from the Assessment Console',
        status: 'Pending',
      }
      return {
        capRequests: [r, ...s.capRequests],
        toast: 'Capability requested — pending Platform Admin grant.',
        audit: push(s.audit, {
          t: now(),
          actor: person.name,
          action: 'CAP_REQUESTED',
          detail: persona.name + ' requested ' + cap,
          hash: auditHash(),
        }),
      }
    }),
  grantCap: (id) =>
    set((s) => {
      const r = s.capRequests.find((x) => x.id === id)
      if (!r) return {}
      return {
        grants: { ...s.grants, [r.cap]: true },
        capRequests: s.capRequests.map((x) => (x.id === id ? { ...x, status: 'Granted' } : x)),
        audit: push(s.audit, {
          t: now(),
          actor: 'A. Svensson',
          action: 'CAP_GRANTED',
          detail: r.cap + ' granted to ' + r.role,
          hash: auditHash(),
        }),
      }
    }),
  denyCap: (id) =>
    set((s) => {
      const r = s.capRequests.find((x) => x.id === id)
      if (!r) return {}
      return {
        capRequests: s.capRequests.map((x) => (x.id === id ? { ...x, status: 'Denied' } : x)),
        audit: push(s.audit, {
          t: now(),
          actor: 'A. Svensson',
          action: 'CAP_DENIED',
          detail: r.cap + ' denied for ' + r.role,
          hash: auditHash(),
        }),
      }
    }),

  // ---- findings ----
  validateFinding: (id) =>
    set((s) => ({ findings: s.findings.map((f) => (f.id === id ? { ...f, state: 'Validated' } : f)) })),
  advRemed: (id) =>
    set((s) => {
      const order: RemediationState[] = ['Open', 'Ticketed', 'Fixed', 'Retest', 'Closed']
      return {
        findings: s.findings.map((f) => {
          if (f.id !== id) return f
          const cur = f.remed || 'Open'
          const remed = order[Math.min(order.length - 1, order.indexOf(cur) + 1)]
          const ticket =
            remed === 'Ticketed' && !f.ticket ? 'JIRA-' + (4100 + Math.floor(Math.random() * 900)) : f.ticket
          return { ...f, remed, ticket }
        }),
        audit: push(s.audit, {
          t: now(),
          actor: PERSON_BY_ROLE[s.role].name,
          action: 'REMEDIATION',
          detail: id + ' remediation advanced',
          hash: auditHash(),
        }),
      }
    }),
  setFindFilter: (k) => set({ findFilter: k }),
  openFinding: (id) => set({ evidenceModal: id }),

  // ---- threat model ----
  setStride: (v) => set({ strideInput: v }),
  genStride: () =>
    set((s) => {
      const txt = (s.strideInput || '').toLowerCase()
      const g: Threat[] = []
      const mk = (title: string, stride: string, asset: string, risk: string): Threat => ({
        id: uid('T'),
        engId: s.activeEngId || undefined,
        title,
        stride,
        asset,
        likelihood: 'Medium',
        impact: risk,
        risk,
        mitig: 'Derived control — review & assign',
        residual: 'Low',
        test: '—',
        ai: true,
      })
      if (/login|auth|password|sign|session|token/.test(txt))
        g.push(mk('Broken authentication / credential stuffing', 'Spoofing', 'Auth service', 'High'))
      if (/api|endpoint|order|cart|checkout|payment/.test(txt))
        g.push(mk('Injection & broken object-level auth on API', 'Tampering', 'API', 'High'))
      if (/db|database|sql|store|data/.test(txt))
        g.push(mk('Sensitive data exposure from data store', 'Info disclosure', 'Data store', 'High'))
      if (/admin|config|console/.test(txt))
        g.push(mk('Repudiation of privileged admin actions', 'Repudiation', 'Admin console', 'Medium'))
      if (/upload|file|import/.test(txt))
        g.push(mk('Malicious upload → remote code execution', 'Elevation of privilege', 'Upload handler', 'High'))
      if (/queue|worker|async|event/.test(txt))
        g.push(mk('DoS via unbounded async processing', 'Denial of service', 'Worker', 'Medium'))
      if (g.length === 0) g.push(mk('Unvalidated trust-boundary crossing', 'Tampering', 'Boundary', 'Medium'))
      return {
        threats: [...g, ...s.threats],
        strideInput: '',
        audit: push(s.audit, {
          t: now(),
          actor: 'Cohere gateway',
          action: 'STRIDE_GENERATED',
          detail: g.length + ' candidate threats proposed from architecture input (human review required)',
          hash: auditHash(),
        }),
      }
    }),
  addThreat: () =>
    set((s) => ({
      threats: [
        {
          id: uid('T'),
          engId: s.activeEngId || undefined,
          title: 'New threat — click to edit',
          stride: 'Tampering',
          asset: '—',
          likelihood: 'Medium',
          impact: 'Medium',
          risk: 'Medium',
          mitig: '—',
          residual: 'Medium',
          test: '—',
        },
        ...s.threats,
      ],
    })),
  editThreat: (id, f, v) =>
    set((s) => ({ threats: s.threats.map((t) => (t.id === id ? { ...t, [f]: v } : t)) })),
  deriveTest: (tid) =>
    set((s) => {
      const t = s.threats.find((x) => x.id === tid)
      if (!t) return {}
      const id = 'TC-' + nextTcn()
      const tc: TestCase = {
        id,
        engId: s.activeEngId || undefined,
        title: 'Test for: ' + t.title,
        from: t.id,
        profile: t.stride + ' · derived',
        state: 'Draft',
        result: 'Not started',
        owner: PERSON_BY_ROLE[s.role].ini,
      }
      return {
        tests: [tc, ...s.tests],
        threats: s.threats.map((x) => (x.id === tid ? { ...x, test: id } : x)),
        audit: push(s.audit, {
          t: now(),
          actor: PERSON_BY_ROLE[s.role].name,
          action: 'TEST_DERIVED',
          detail: id + ' derived from ' + tid + ' → linked',
          hash: auditHash(),
        }),
      }
    }),
  addDfd: () => set((s) => ({ dfd: [...s.dfd, { name: 'New node', kind: 'process' }] })),
  editDfd: (i, name) =>
    set((s) => {
      const a = [...s.dfd]
      a[i] = { ...a[i], name }
      return { dfd: a }
    }),

  // ---- platform ----
  toggleAdapter: (id) =>
    set((s) => ({
      adapters: s.adapters.map((a) =>
        a.id === id
          ? { ...a, status: a.status === 'Enabled' ? 'Disabled' : 'Enabled', allow: a.status !== 'Enabled' }
          : a,
      ),
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'ADAPTER_TOGGLED',
        detail: id + ' allow-list toggled',
        hash: auditHash(),
      }),
    })),
  toggleConnector: (id) =>
    set((s) => ({
      connectors: s.connectors.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Connected' ? 'Not connected' : 'Connected' } : c,
      ),
      toast: 'Connector updated.',
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'CONNECTOR_TOGGLED',
        detail: id + ' connection toggled',
        hash: auditHash(),
      }),
    })),
  killRunner: (id) =>
    set((s) => ({
      runners: s.runners.map((r) => (r.id === id ? { ...r, state: 'Terminated', ttl: '—', cpu: '0%' } : r)),
      audit: push(s.audit, {
        t: now(),
        actor: PERSON_BY_ROLE[s.role].name,
        action: 'RUNNER_KILLED',
        detail: id + ' torn down (per-runner kill)',
        hash: auditHash(),
      }),
    })),
  killAll: () =>
    set((s) => ({
      runners: s.runners.map((r) =>
        r.state === 'Running' || r.state === 'Sealing evidence' ? { ...r, state: 'Terminated', ttl: '—', cpu: '0%' } : r,
      ),
      jobs: s.jobs.map((j) =>
        j.stage === 'running'
          ? { ...j, stage: 'denied' as Stage, denyReason: 'Halted by global kill-switch — all active testing stopped by operator.' }
          : j,
      ),
      toast: 'Kill-switch engaged — all runners torn down, active jobs halted.',
      audit: push(s.audit, {
        t: now(),
        actor: PERSON_BY_ROLE[s.role].name,
        action: 'KILL_SWITCH',
        detail: 'Global kill-switch engaged — emergency stop',
        hash: auditHash(),
      }),
    })),

  // ---- settings ----
  setSetting: (f, v) => set((s) => ({ settings: { ...s.settings, [f]: v } })),
  setConnKey: (id, v) => set((s) => ({ settings: { ...s.settings, keys: { ...s.settings.keys, [id]: v } } })),
  saveSettings: () =>
    set((s) => ({
      toast: 'Integration settings saved & sealed to config vault.',
      audit: push(s.audit, {
        t: now(),
        actor: 'A. Svensson',
        action: 'SETTINGS_SAVED',
        detail: 'Kali backend / Cohere gateway / connector keys updated',
        hash: auditHash(),
      }),
    })),

  // ---- copilot ----
  toggleCopilot: () => set((s) => ({ copilotOpen: !s.copilotOpen })),
  askCopilot: (q) =>
    set((s) => {
      const eng = s.engagements.find((e) => e.id === s.activeEngId) || seed.SEED_ENGAGEMENT
      const F = s.findings.filter((f) => (f.engId || 'ENG-2026-014') === s.activeEngId)
      const crit = F.filter((f) => f.sev === 'Critical').length
      const high = F.filter((f) => f.sev === 'High').length
      const T = s.tests.filter((t) => (t.engId || 'ENG-2026-014') === s.activeEngId)
      const passed = T.filter((t) => t.state === 'Passed').length
      const cov = T.length ? Math.round((passed / T.length) * 100) : 0
      let a = ''
      let cites = ''
      if (/summar/i.test(q)) {
        a =
          eng.title +
          ': ' +
          F.length +
          ' findings (' +
          crit +
          ' critical, ' +
          high +
          ' high) across ' +
          T.length +
          ' test cases, ' +
          cov +
          '% coverage. All testing bounded by ' +
          (eng.roe ? eng.roe.WINDOW : 'the RoE') +
          '; deterministic policy recorded zero out-of-scope actions.'
        cites = 'cites: FND-01, FND-02, engagement RoE'
      } else if (/exec/i.test(q)) {
        a =
          'For leadership: the authorised assessment of ' +
          eng.title +
          ' identified ' +
          crit +
          ' critical and ' +
          high +
          ' high-severity issues requiring prioritised remediation. Controls held throughout — no production impact, no scope breaches. Residual risk is tracked to closure with owners and due dates.'
        cites = 'cites: findings roll-up, remediation tracker'
      } else if (/next|test/i.test(q)) {
        a =
          'Suggested next steps: finish TC-04 (price/quantity tampering, in progress), then cover the un-exercised OWASP categories — Broken Access Control (A01) and BOLA (API1), which have no test case yet. Derive tests from threats T-01 and T-02.'
        cites = 'cites: OWASP coverage matrix, threat model'
      } else {
        a =
          'Governance model: AI (me) may interpret, plan and draft — never authorise or execute. Every action is a schema-constrained ActionIntent that clears deterministic policy, human four-eyes approval and a signed JobManifest before an ephemeral Kali runner executes it. My output is untrusted data, not an instruction.'
        cites = 'cites: design principles, policy-as-code'
      }
      return { copilotMsgs: [...s.copilotMsgs, { q, a, cites }] }
    }),

  // ---- dark web ----
  addDW: () =>
    set((s) => ({
      darkweb: [
        { id: uid('dw'), name: 'New monitor — click to configure scope', scope: '—', cadence: 'Daily', status: 'Active', last: '—', hits: 0, sev: 'low' },
        ...s.darkweb,
      ],
    })),
  openDwCfg: () => set({ dwCfg: { name: '', scope: '', cadence: 'Daily', sev: 'medium' } }),
  setDwCfg: (f, v) => set((s) => ({ dwCfg: { ...(s.dwCfg as DwCfgDraft), [f]: v } })),
  saveDwCfg: () =>
    set((s) => {
      const d = s.dwCfg || { name: '', scope: '', cadence: 'Daily', sev: 'medium' }
      const mon: DarkwebMonitor = {
        id: uid('dw'),
        name: d.name || 'Untitled monitor',
        scope: d.scope || '—',
        cadence: d.cadence || 'Daily',
        status: 'Active',
        last: '—',
        hits: 0,
        sev: d.sev || 'medium',
      }
      return {
        darkweb: [mon, ...s.darkweb],
        dwCfg: null,
        audit: push(s.audit, {
          t: now(),
          actor: PERSON_BY_ROLE[s.role].name,
          action: 'DARKWEB_MONITOR',
          detail: 'Scheduled monitor "' + mon.name + '" · ' + mon.cadence,
          hash: auditHash(),
        }),
      }
    }),
  toggleDW: (id) =>
    set((s) => ({
      darkweb: s.darkweb.map((d) => (d.id === id ? { ...d, status: d.status === 'Active' ? 'Paused' : 'Active' } : d)),
    })),
  runDW: (id) =>
    set((s) => {
      const d = s.darkweb.find((x) => x.id === id)
      return {
        darkweb: s.darkweb.map((x) => (x.id === id ? { ...x, last: now().slice(0, 5) } : x)),
        audit: push(s.audit, {
          t: now(),
          actor: 'A. Svensson',
          action: 'DARKWEB_SCAN',
          detail: 'On-demand dark web check run — ' + (d ? d.name : id),
          hash: auditHash(),
        }),
      }
    }),

  // ---- runbooks ----
  toggleRunStep: (rid, i) =>
    set((s) => ({
      runbooks: s.runbooks.map((r) =>
        r.id !== rid ? r : { ...r, steps: r.steps.map((st, j) => (j === i ? { ...st, done: !st.done } : st)) },
      ),
    })),
  attachRunbook: (rid) =>
    set((s) => {
      const r = s.runbooks.find((x) => x.id === rid)
      if (!r) return {}
      const nowAttached = !r.attached
      return {
        runbooks: s.runbooks.map((x) => (x.id === rid ? { ...x, attached: nowAttached } : x)),
        audit: nowAttached
          ? push(s.audit, {
              t: now(),
              actor: PERSON_BY_ROLE[s.role].name,
              action: 'RUNBOOK_ATTACHED',
              detail: r.title + ' attached to ' + s.activeEngId,
              hash: auditHash(),
            })
          : s.audit,
      }
    }),

  // ---- reporting ----
  openReport: (kind) => set({ reportModal: kind }),
  saveReportVersion: (kind) =>
    set((s) => {
      const list = s.reportVersions
      const v = 'v' + (list.length + 1) + '.0'
      return {
        reportVersions: [
          { v, kind: kind || 'Report', t: now().slice(0, 5), by: PERSON_BY_ROLE[s.role].name },
          ...list,
        ],
        audit: push(s.audit, {
          t: now(),
          actor: PERSON_BY_ROLE[s.role].name,
          action: 'REPORT_VERSION',
          detail: (kind || 'Report') + ' ' + v + ' saved & sealed',
          hash: auditHash(),
        }),
      }
    }),

  // ---- header controls ----
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen, searchQ: '' })),
  setSearchQ: (v) => set({ searchQ: v }),
  setTenant: (t) => set({ tenant: t, tenantMenu: false }),
  toggleTenantMenu: () => set((s) => ({ tenantMenu: !s.tenantMenu })),
  toggleNotif: () => set((s) => ({ notifMenu: !s.notifMenu })),
  readNotif: (key, view) => set((s) => ({ readNotifs: { ...s.readNotifs, [key]: true }, view: view || s.view, notifMenu: false })),
  markAllRead: () => set((s) => ({ readNotifs: { ...s.readNotifs, approval: true, dw: true, runner: true } })),
  sendTeams: () => set({ toast: 'Sent to Teams #sec-ops and email to on-call.', notifMenu: false }),
  clearToast: () => set({ toast: null }),
}))

// module-scoped counters (mirrors the prototype's this._tc / this._tcn)
let tc = 0
function nextTc(): number {
  tc += 1
  return tc
}
let tcn = 90
function nextTcn(): number {
  tcn += 1
  return tcn
}

// ---- live-mode bridge: propose an intent through the server policy engine ----
function mapServerIntent(si: ServerIntent, engId: string): Job {
  return {
    id: si.id,
    tool: si.tool,
    klass: si.klass,
    obj: si.objective,
    target: si.target,
    risk: si.risk as Job['risk'],
    stage: si.stage as Job['stage'],
    fourEyes: si.fourEyes,
    internal: si.internal,
    denyReason: si.denyReason,
    params: JSON.stringify(si, null, 0),
    proposer: 'Cohere gateway',
    by: null,
    engId,
    attack: si.fourEyes ? 'TA0001 Initial Access · T1190' : 'TA0007 Discovery · T1046',
  }
}

function liveCreateTarget() {
  const s = useStore.getState()
  const d = s.targetDraft
  if (!d || !s.activeEngId) return
  const engId = s.activeEngId
  useStore.setState({ targetModal: false, targetDraft: null, view: 'console' })
  api
    .propose(s.role, {
      engagementId: engId,
      perspective: d.perspective,
      assetType: d.assetType,
      target: d.name,
      objective: d.objective,
      authContext: d.authContext,
    })
    .then(({ intent, decision }) => {
      useStore.setState((st) => ({
        jobs: [mapServerIntent(intent, engId), ...st.jobs],
        toast: `Server policy: ${decision.effect}${decision.code ? ' · ' + decision.code : ''}`,
        audit: push(st.audit, {
          t: now(),
          actor: PERSON_BY_ROLE[st.role].name,
          action: decision.effect === 'DENY' ? 'JOB_DENIED' : 'INTENT_PROPOSED',
          detail: `${intent.id} ${intent.tool} → ${decision.effect} (server-enforced)`,
          hash: auditHash(),
        }),
      }))
    })
    .catch((err: Error) => useStore.setState({ toast: 'Server rejected: ' + err.message }))
}

// re-export for convenience in views
export { initials }
