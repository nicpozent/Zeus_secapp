// Scope resolution (invariant #8: "scope is law").
// Exact host, `*.wildcard` suffix, or CIDR containment — never substring.
// This is the authoritative server-side copy; the frontend has a mirror for UX,
// but this is the one that gates execution.

function toInt(a: string, b: string, c: string, d: string): number {
  return ((+a << 24) | (+b << 16) | (+c << 8) | +d) >>> 0
}

export function scopeMatch(name: string | undefined, list: string[] | undefined): boolean {
  if (!name) return true
  const nm = name.toLowerCase().trim()
  const ip = nm.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)

  return (list || []).some((raw) => {
    const h = (raw || '').split(' ')[0].toLowerCase()
    if (!h) return false
    if (h === nm) return true
    if (h.startsWith('*.')) {
      const b = h.slice(2)
      return nm === b || nm.endsWith('.' + b)
    }
    const c = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/)
    if (c && ip) {
      const bits = +c[5]
      const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0
      return (
        ((toInt(ip[1], ip[2], ip[3], ip[4]) & mask) >>> 0) ===
        ((toInt(c[1], c[2], c[3], c[4]) & mask) >>> 0)
      )
    }
    return false
  })
}

// A target may be excluded even if it also matches the allow-list — exclusion wins.
export function isExcluded(name: string, exclusions: string[]): boolean {
  return scopeMatch(name, exclusions)
}
