// Server-side domain model for the governance plane.

export type RoleId = 'pentester' | 'hacker' | 'admin' | 'stakeholder'
export type Risk = 'low' | 'medium' | 'high' | 'critical'
export type Stage = 'proposed' | 'policy' | 'approval' | 'manifest' | 'running' | 'evidence' | 'denied'

export interface Principal {
  sub: string
  name: string
  role: RoleId
  grants: string[] // granted capabilities, e.g. "Exploit validation"
}

export interface Engagement {
  id: string
  title: string
  client?: string
  status: 'SCOPING' | 'ACTIVE' | 'ARCHIVED'
  authorised: boolean
  authRef: string
  inScope: string[]
  exclusions: string[]
  window?: string
}

export type Objective =
  | 'Discovery'
  | 'Vulnerability scan'
  | 'Config review'
  | 'Exploit validation'
  | 'Privilege escalation'

export interface IntentInput {
  engagementId: string
  perspective: 'External' | 'Internal network'
  assetType: string
  target: string
  objective: Objective
  authContext: string
}

export interface Intent {
  id: string
  engagementId: string
  tool: string
  klass: string
  objective: string
  target: string
  risk: Risk
  stage: Stage
  fourEyes: boolean
  internal: boolean
  denyReason?: string
  policyCode?: string
  params: Record<string, unknown>
  proposer: string
  proposedBy: string | null
  approvedBy?: string
  manifestId?: string
  createdAt: string
}

export interface JobManifest {
  id: string
  intentId: string
  engagementId: string
  tool: string
  klass: string
  target: string
  params: Record<string, unknown>
  egress: string[]
  issuedAt: string
  issuer: string
  signature: string // base64 ed25519 signature over the canonical body
  alg: 'ed25519'
}

export interface AuditEvent {
  seq: number
  t: string
  actor: string
  action: string
  detail: string
  prevHash: string
  hash: string
}

export interface Runner {
  id: string
  intentId: string
  image: string
  state: 'Provisioning' | 'Running' | 'Sealing evidence' | 'Terminated'
  zone: string
  startedAt: string
  log: string[]
}
