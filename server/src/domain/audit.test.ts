import { describe, it, expect } from 'vitest'
import { AuditLog, GENESIS } from './audit'

describe('hash-chained audit', () => {
  it('links each event to the previous hash', () => {
    const log = new AuditLog()
    const a = log.append({ t: '1', actor: 'x', action: 'A', detail: 'one' })
    const b = log.append({ t: '2', actor: 'y', action: 'B', detail: 'two' })
    expect(a.prevHash).toBe(GENESIS)
    expect(b.prevHash).toBe(a.hash)
    expect(a.hash).not.toBe(b.hash)
  })

  it('verifies an untampered chain', () => {
    const log = new AuditLog()
    for (let i = 0; i < 5; i++) log.append({ t: String(i), actor: 'a', action: 'ACT', detail: 'd' + i })
    expect(log.verify()).toEqual({ ok: true, brokenAt: null })
  })

  it('detects tampering with an earlier event', () => {
    const log = new AuditLog()
    for (let i = 0; i < 5; i++) log.append({ t: String(i), actor: 'a', action: 'ACT', detail: 'd' + i })
    // Reach into the private array and mutate an earlier detail.
    const events = (log as unknown as { events: { detail: string }[] }).events
    events[2].detail = 'tampered'
    const res = log.verify()
    expect(res.ok).toBe(false)
    expect(res.brokenAt).toBe(2)
  })
})
