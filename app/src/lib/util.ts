// Small helpers shared across the store and views.

// Short pseudo-hash for the (demo) hash-chained audit trail. In production
// this is a real hash chain sealed server-side.
export function auditHash(): string {
  return (
    Math.random().toString(16).slice(2, 6) + '…' + Math.random().toString(16).slice(2, 5)
  )
}

export function now(): string {
  return new Date().toTimeString().slice(0, 8)
}

export function nowClock(): string {
  return new Date().toTimeString().slice(0, 8) + ' CET'
}

let counter = 0
export function uid(prefix: string): string {
  counter += 1
  return prefix + '-' + Date.now().toString(36) + counter
}

export function initials(s: string | undefined): string {
  return (s || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
