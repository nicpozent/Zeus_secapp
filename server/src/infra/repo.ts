// Persistence. In-memory reference implementation behind a repository seam —
// a real deployment swaps this for Postgres (engagements/intents/audit) + a WORM
// object store (evidence) implementing the same Repo shape. Kept dependency-free
// so the service runs anywhere without native builds.

import { AuditLog } from '../domain/audit'
import type { Engagement, Intent, JobManifest, Runner } from '../domain/types'

export interface Repo {
  engagements: Map<string, Engagement>
  intents: Map<string, Intent>
  manifests: Map<string, JobManifest>
  runners: Map<string, Runner>
  audit: AuditLog
  grants: Map<string, Set<string>> // principal sub -> granted capabilities
  seqIntent: number
}

export function createRepo(): Repo {
  const repo: Repo = {
    engagements: new Map(),
    intents: new Map(),
    manifests: new Map(),
    runners: new Map(),
    audit: new AuditLog(),
    grants: new Map(),
    seqIntent: 3100,
  }
  seed(repo)
  return repo
}

function seed(repo: Repo) {
  const eng: Engagement = {
    id: 'ENG-2026-014',
    title: 'Checkout & Payments API — authorised assessment',
    client: 'Biltema',
    status: 'ACTIVE',
    authorised: true,
    authRef: 'AUTH-2026-014 (signed 14 Jul 2026)',
    inScope: ['shop.biltema.com', 'api.biltema.com', 'staging.shop.biltema.com', 'api-staging.biltema.com'],
    exclusions: ['payments-gw.biltema.com', '*.corp.biltema.internal'],
    window: 'Mon–Thu 20:00–02:00 CET',
  }
  repo.engagements.set(eng.id, eng)

  repo.audit.append({
    t: new Date().toISOString(),
    actor: 'system',
    action: 'ENGAGEMENT_ACTIVATED',
    detail: `${eng.id} seeded and active; RoE window open`,
  })
}

export function nextIntentId(repo: Repo): string {
  repo.seqIntent += 1
  return 'AI-' + repo.seqIntent
}
