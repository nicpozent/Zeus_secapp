import { describe, it, expect } from 'vitest'
import { scopeMatch } from './scope'

describe('scopeMatch', () => {
  const list = ['shop.biltema.com', '*.staging.biltema.com', '10.0.0.0/24']

  it('matches exact host', () => {
    expect(scopeMatch('shop.biltema.com', list)).toBe(true)
  })

  it('is not a substring match', () => {
    // "evil-shop.biltema.com.attacker.com" must NOT match "shop.biltema.com"
    expect(scopeMatch('evil-shop.biltema.com.attacker.com', list)).toBe(false)
    expect(scopeMatch('notshop.biltema.com', list)).toBe(false)
  })

  it('matches wildcard suffix and the bare base', () => {
    expect(scopeMatch('api.staging.biltema.com', list)).toBe(true)
    expect(scopeMatch('staging.biltema.com', list)).toBe(true)
    expect(scopeMatch('staging.biltema.com.evil.com', list)).toBe(false)
  })

  it('matches CIDR containment', () => {
    expect(scopeMatch('10.0.0.5', list)).toBe(true)
    expect(scopeMatch('10.0.0.255', list)).toBe(true)
    expect(scopeMatch('10.0.1.5', list)).toBe(false)
  })

  it('handles annotated entries (host with trailing note)', () => {
    expect(scopeMatch('payments-gw.biltema.com', ['payments-gw.biltema.com (PROD)'])).toBe(true)
  })

  it('empty target resolves true (discovery pre-resolution); empty list denies', () => {
    expect(scopeMatch(undefined, list)).toBe(true)
    expect(scopeMatch('anything.com', [])).toBe(false)
  })
})
