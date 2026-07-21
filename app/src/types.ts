// Core domain types for the Zeus governance plane.
// Mirrors the data model in SDD.md §3.

export type ThemeId = 'command' | 'daylight' | 'carbon'

export type RoleId = 'pentester' | 'hacker' | 'admin' | 'stakeholder'

export type Risk = 'low' | 'medium' | 'high' | 'critical'

export type Stage =
  | 'proposed'
  | 'policy'
  | 'approval'
  | 'manifest'
  | 'running'
  | 'evidence'
  | 'denied'

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low'

export type RemediationState = 'Open' | 'Ticketed' | 'Fixed' | 'Retest' | 'Closed'

export interface Roe {
  [key: string]: string
}

export interface Engagement {
  id: string
  title: string
  client?: string
  target: string
  status: 'SCOPING' | 'ACTIVE' | string
  authRef: string
  roe: Roe
  authorised: boolean
  inScope: string[]
  exclusions: string[]
  profiles?: string[]
  environment?: string
  maxImpact?: string
  dataClass?: string
  retention?: string
  emergency?: string
  aiProvider?: boolean
  fresh?: boolean
  archived?: boolean
}

export interface Job {
  id: string
  tool: string
  klass: string
  obj: string
  target: string
  risk: Risk
  stage: Stage
  params: string
  proposer: string
  by: string | null
  fourEyes?: boolean
  internal?: boolean
  denyReason?: string
  delegatedTo?: string
  attack?: string
  engId?: string
}

export interface Finding {
  id: string
  title: string
  sev: Severity
  owasp: string
  state: string
  target: string
  conf: string
  evidence: number
  note: string
  remed?: RemediationState
  ticket?: string
  engId?: string
}

export interface OsintEntity {
  id: string
  entity: string
  type: string
  src: string
  conf: string
  note: string
  inScope: boolean
  engId?: string
}

export interface Threat {
  id: string
  title: string
  stride: string
  asset: string
  likelihood: string
  impact: string
  risk: string
  mitig: string
  residual: string
  test: string
  ai?: boolean
  engId?: string
}

export interface TestCase {
  id: string
  title: string
  from: string
  profile: string
  state: string
  result: string
  owner: string
  engId?: string
}

export interface PolicyRule {
  id: string
  rule: string
  effect: string
  evals: number
  denies: number
}

export interface AuditEvent {
  t: string
  actor: string
  action: string
  detail: string
  hash: string
}

export interface DarkwebMonitor {
  id: string
  name: string
  scope: string
  cadence: string
  status: string
  last: string
  hits: number
  sev: string
}

export interface EntraPrincipal {
  id: string
  name: string
  email: string
  type: 'user' | 'group'
  obj: string
  appRole: RoleId
}

export interface CapabilityRequest {
  id: string
  role: string
  by: string
  cap: string
  reason: string
  status: 'Pending' | 'Granted' | 'Denied'
}

export interface EvidenceItem {
  kind: string
  src: string
  hash: string
  t: string
  body: string
}

export interface Runbook {
  id: string
  title: string
  role: RoleId
  owner: string
  attached: boolean
  steps: { t: string; done: boolean }[]
}

export interface DfdNode {
  name: string
  kind: string
}

export interface Adapter {
  id: string
  tool: string
  ver: string
  pkg: string
  klass: string
  schema: string
  attack: string
  status: 'Enabled' | 'Disabled'
  allow: boolean
}

export interface Connector {
  id: string
  name: string
  kind: string
  status: 'Connected' | 'Not connected'
  rate: string
  last: string
}

export interface Runner {
  id: string
  image: string
  job: string
  state: 'Running' | 'Sealing evidence' | 'Idle' | 'Terminated'
  zone: string
  ttl: string
  cpu: string
  log: string[]
}

export interface ReportVersion {
  v: string
  kind: string
  t: string
  by: string
}

export interface Settings {
  kaliMode: string
  kaliImage: string
  kaliEndpoint: string
  kaliAuth: string
  kaliPool: string
  egress: string
  cohereEndpoint: string
  cohereModel: string
  cohereKey: string
  keys: Record<string, string>
}

export interface CopilotMessage {
  q: string
  a: string
  cites: string
}

export interface Person {
  name: string
  ini: string
  role?: string
}

export interface Persona {
  id: RoleId
  name: string
  ini: string
  desc: string
}

export interface Capabilities {
  propose: boolean
  run: boolean
  approve: boolean
  grant: boolean
  readonly: boolean
  canTarget: boolean
  offensive: boolean
  views: ViewId[]
}

export interface StageMeta {
  label: string
  sub: string
  glyph: string
  color: string
}

export type ViewId =
  | 'overview'
  | 'osint'
  | 'threats'
  | 'tests'
  | 'console'
  | 'runbooks'
  | 'approvals'
  | 'findings'
  | 'report'
  | 'analytics'
  | 'ai'
  | 'access'
  | 'engagements'
  | 'adapters'
  | 'runners'
  | 'connectors'
  | 'settings'
