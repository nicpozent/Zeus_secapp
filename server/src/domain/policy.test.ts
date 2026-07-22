import { describe, it, expect } from 'vitest'
import { evaluate } from './policy'
import type { Engagement, IntentInput, Principal } from './types'

const eng: Engagement = {
  id: 'ENG-2026-014',
  title: 'Checkout',
  status: 'ACTIVE',
  authorised: true,
  authRef: 'AUTH',
  inScope: ['staging.shop.biltema.com', 'api-staging.biltema.com'],
  exclusions: ['payments-gw.biltema.com (PROD)', '*.corp.biltema.internal'],
}
const scoping: Engagement = { ...eng, authorised: false, status: 'SCOPING' }

const pentester: Principal = { sub: 'u-oh', name: 'Omar', role: 'pentester', grants: [] }
const hacker: Principal = { sub: 'u-en', name: 'Erik', role: 'hacker', grants: ['Internal-network testing', 'Exploit validation'] }
const admin: Principal = { sub: 'u-as', name: 'Anna', role: 'admin', grants: [] }

const base: Omit<IntentInput, 'objective' | 'target'> = {
  engagementId: 'ENG-2026-014',
  perspective: 'External',
  assetType: 'IIS / Website',
  authContext: 'Unauthenticated',
}
const intent = (over: Partial<IntentInput>): IntentInput => ({ ...base, objective: 'Vulnerability scan', target: 'staging.shop.biltema.com', ...over })

describe('policy engine (fail-closed, default-deny)', () => {
  it('allows an in-scope low-impact scan for a pentester', () => {
    const d = evaluate(intent({}), eng, pentester)
    expect(d.effect).toBe('ALLOW')
    expect(d.stage).toBe('proposed')
  })

  it('POL-AUTH: denies everything while the engagement is unauthorised', () => {
    const d = evaluate(intent({}), scoping, pentester)
    expect(d.effect).toBe('DENY')
    expect(d.code).toBe('POL-AUTH')
  })

  it('POL-01: denies an out-of-scope target', () => {
    const d = evaluate(intent({ target: 'unknown.example.com' }), eng, pentester)
    expect(d.effect).toBe('DENY')
    expect(d.code).toBe('POL-01')
  })

  it('POL-02: denies exploit-class against an excluded/production target', () => {
    const d = evaluate(intent({ target: 'payments-gw.biltema.com', objective: 'Exploit validation' }), eng, hacker)
    expect(d.effect).toBe('DENY')
    expect(d.code).toBe('POL-02')
  })

  it('POL-03: exploit validation not granted for a pentester → deny', () => {
    const d = evaluate(intent({ target: 'api-staging.biltema.com', objective: 'Exploit validation' }), eng, pentester)
    expect(d.effect).toBe('DENY')
    expect(d.code).toBe('POL-03')
  })

  it('POL-03: exploit validation granted for a hacker → HOLD for four-eyes', () => {
    const d = evaluate(intent({ target: 'api-staging.biltema.com', objective: 'Exploit validation' }), eng, hacker)
    expect(d.effect).toBe('HOLD')
    expect(d.stage).toBe('approval')
    expect(d.fourEyes).toBe(true)
  })

  it('POL-CAP: internal-network testing without the grant → deny', () => {
    const d = evaluate(intent({ perspective: 'Internal network', target: 'staging.shop.biltema.com' }), eng, pentester)
    expect(d.effect).toBe('DENY')
    expect(d.code).toBe('POL-CAP')
  })

  it('segregation of duties: an admin may not propose', () => {
    const d = evaluate(intent({}), eng, admin)
    expect(d.effect).toBe('DENY')
  })

  it('discovery is permitted before scope resolution', () => {
    const d = evaluate(intent({ objective: 'Discovery', target: 'new-host.biltema.com' }), eng, pentester)
    expect(d.effect).toBe('ALLOW')
  })
})
