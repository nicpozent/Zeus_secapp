// Scope resolution (SDD §5, invariant #8: "scope is law").
// A target resolves in-scope iff it matches the allow-list by exact host,
// `*.wildcard` suffix, OR CIDR containment. Never a naive substring check.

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
    // exact host
    if (h === nm) return true
    // wildcard suffix
    if (h.startsWith('*.')) {
      const b = h.slice(2)
      return nm === b || nm.endsWith('.' + b)
    }
    // CIDR containment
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
