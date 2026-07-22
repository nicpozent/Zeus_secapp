// Immutable, hash-chained audit trail (invariant #7).
//
// Each event's hash = sha256(prevHash || seq || t || actor || action || detail).
// Any tampering with an earlier event breaks every subsequent hash, so the chain
// is verifiable end-to-end. This is a real chain (unlike a random demo hash).

import { createHash } from 'node:crypto'
import type { AuditEvent } from './types'

export const GENESIS = '0'.repeat(64)

export interface AuditInput {
  t: string
  actor: string
  action: string
  detail: string
}

export class AuditLog {
  private events: AuditEvent[] = []

  append(e: AuditInput): AuditEvent {
    const seq = this.events.length
    const prevHash = seq === 0 ? GENESIS : this.events[seq - 1].hash
    const hash = hashEvent(prevHash, seq, e)
    const event: AuditEvent = { seq, prevHash, hash, ...e }
    this.events.push(event)
    return event
  }

  list(): AuditEvent[] {
    // newest-first for display; the stored order is append-only oldest-first.
    return [...this.events].reverse()
  }

  // Recompute the chain and confirm every link — returns the first broken seq, or null.
  verify(): { ok: boolean; brokenAt: number | null } {
    let prev = GENESIS
    for (const e of this.events) {
      const expected = hashEvent(prev, e.seq, e)
      if (expected !== e.hash || e.prevHash !== prev) return { ok: false, brokenAt: e.seq }
      prev = e.hash
    }
    return { ok: true, brokenAt: null }
  }
}

export function hashEvent(prevHash: string, seq: number, e: AuditInput): string {
  return createHash('sha256')
    .update(prevHash)
    .update('|' + seq + '|' + e.t + '|' + e.actor + '|' + e.action + '|' + e.detail)
    .digest('hex')
}
