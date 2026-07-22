// Typed client for the Zeus governance API (../../server).
//
// "Live mode" is opt-in: set VITE_ZEUS_API (e.g. http://127.0.0.1:8787) to route
// governance-critical actions through the server so decisions are ENFORCED
// server-side rather than computed in the browser. With it unset, the app runs
// fully client-side (the offline demo). This is the seam that turns the
// demonstrated governance model into an enforced one.

import type { RoleId } from '../types'

export const API_BASE: string | undefined = import.meta.env.VITE_ZEUS_API
export const liveMode = (): boolean => !!API_BASE

export interface PolicyDecision {
  effect: 'ALLOW' | 'HOLD' | 'DENY'
  stage: string
  code: string | null
  reason: string
  fourEyes: boolean
  risk: string
  tool: string
  klass: string
}

export interface ServerIntent {
  id: string
  engagementId: string
  tool: string
  klass: string
  objective: string
  target: string
  risk: string
  stage: string
  fourEyes: boolean
  internal: boolean
  denyReason?: string
  policyCode?: string
  manifestId?: string
  approvedBy?: string
}

export interface ProposeInput {
  engagementId: string
  perspective: string
  assetType: string
  target: string
  objective: string
  authContext: string
}

// token cache per persona (dev issuer stands in for Entra OIDC)
const tokens = new Map<RoleId, string>()

async function tokenFor(role: RoleId): Promise<string> {
  const cached = tokens.get(role)
  if (cached) return cached
  const res = await fetch(`${API_BASE}/auth/dev-token`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ role }),
  })
  if (!res.ok) throw new Error('dev-token failed: ' + res.status)
  const { token } = (await res.json()) as { token: string }
  tokens.set(role, token)
  return token
}

async function call<T>(role: RoleId, path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = await tokenFor(role)
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error || res.statusText)
  return data as T
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export const api = {
  health: () => fetch(`${API_BASE}/health`).then((r) => r.json()),
  me: (role: RoleId) => call(role, '/me'),
  propose: (role: RoleId, input: ProposeInput) =>
    call<{ intent: ServerIntent; decision: PolicyDecision }>(role, '/intents', 'POST', input),
  advance: (role: RoleId, id: string) => call<ServerIntent>(role, `/intents/${id}/advance`, 'POST'),
  approve: (role: RoleId, id: string) => call<ServerIntent>(role, `/intents/${id}/approve`, 'POST'),
  deny: (role: RoleId, id: string) => call<ServerIntent>(role, `/intents/${id}/deny`, 'POST'),
  authorise: (role: RoleId, engId: string) => call(role, `/engagements/${engId}/authorise`, 'POST'),
  killAll: (role: RoleId) => call<{ killed: string[] }>(role, '/runners/kill-all', 'POST'),
  runners: (role: RoleId) => call(role, '/runners'),
  audit: (role: RoleId) => call(role, '/audit'),
  auditVerify: (role: RoleId) => call<{ ok: boolean; brokenAt: number | null }>(role, '/audit/verify'),
  manifest: (role: RoleId, id: string) =>
    call<{ manifest: unknown; signatureValid: boolean }>(role, `/manifests/${id}`),
}
