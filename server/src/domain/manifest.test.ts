import { describe, it, expect } from 'vitest'
import { buildManifest, verifyManifest } from './manifest'
import type { Engagement, Intent } from './types'

const eng: Engagement = {
  id: 'ENG-2026-014',
  title: 'Checkout',
  status: 'ACTIVE',
  authorised: true,
  authRef: 'AUTH',
  inScope: ['staging.shop.biltema.com'],
  exclusions: [],
}
const intent: Intent = {
  id: 'AI-3101',
  engagementId: eng.id,
  tool: 'nuclei',
  klass: 'active · low-impact',
  objective: 'Vulnerability scan',
  target: '[external] staging.shop.biltema.com',
  risk: 'medium',
  stage: 'manifest',
  fourEyes: false,
  internal: false,
  params: { rate: '10/s' },
  proposer: 'Cohere gateway',
  proposedBy: 'Omar',
  createdAt: '2026-07-21T00:00:00Z',
}

describe('signed JobManifest', () => {
  it('produces a verifiable ed25519 signature and pins egress to scope', () => {
    const m = buildManifest(intent, eng, 'broker', '2026-07-21T00:00:01Z')
    expect(m.alg).toBe('ed25519')
    expect(m.egress).toEqual(eng.inScope)
    expect(verifyManifest(m)).toBe(true)
  })

  it('fails verification if the manifest body is tampered', () => {
    const m = buildManifest(intent, eng, 'broker', '2026-07-21T00:00:01Z')
    const tampered = { ...m, target: 'payments-gw.biltema.com' }
    expect(verifyManifest(tampered)).toBe(false)
  })
})
