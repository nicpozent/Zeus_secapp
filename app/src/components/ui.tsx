import type { CSSProperties, ReactNode } from 'react'

// ---- shared style tokens (reference CSS variables so themes swap cleanly) ----
export const mono = "'IBM Plex Mono', monospace"
export const display = "'Space Grotesk', sans-serif"

export function Card({
  children,
  style,
  className,
  onClick,
}: {
  children: ReactNode
  style?: CSSProperties
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      className={'zcard ' + (className || '')}
      onClick={onClick}
      style={{
        background: 'var(--panel)',
        border: '1px solid var(--line)',
        borderRadius: 16,
        boxShadow: 'var(--shadow)',
        padding: 20,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function Label({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: mono,
        fontSize: 10.5,
        fontWeight: 600,
        letterSpacing: 1.2,
        textTransform: 'uppercase',
        color: 'var(--faint)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function H1({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <h1
      style={{
        fontFamily: display,
        fontWeight: 700,
        fontSize: 29,
        letterSpacing: '-0.5px',
        color: 'var(--text)',
        margin: '6px 0 0',
        ...style,
      }}
    >
      {children}
    </h1>
  )
}

export function Btn({
  children,
  onClick,
  variant = 'ghost',
  style,
  title,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'hot' | 'soft'
  style?: CSSProperties
  title?: string
}) {
  const base: CSSProperties = {
    border: '1px solid var(--line)',
    borderRadius: 10,
    padding: '9px 15px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    color: 'var(--text)',
    background: 'var(--chip)',
    fontFamily: "'IBM Plex Sans', sans-serif",
    whiteSpace: 'nowrap',
  }
  const variants: Record<string, CSSProperties> = {
    primary: { background: 'var(--grad)', color: '#fff', border: 'none' },
    hot: { background: 'var(--grad-hot)', color: '#fff', border: 'none' },
    ghost: {},
    soft: { background: 'var(--panel2)' },
  }
  return (
    <button className="zbtn" title={title} onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  )
}

export function Chip({
  children,
  color,
  style,
}: {
  children: ReactNode
  color?: string
  style?: CSSProperties
}) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 10.5,
        fontWeight: 600,
        padding: '3px 8px',
        borderRadius: 6,
        background: color ? `color-mix(in srgb, ${color} 16%, transparent)` : 'var(--chip)',
        color: color || 'var(--muted)',
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  )
}

export function Pill({
  children,
  color,
  style,
}: {
  children: ReactNode
  color?: string
  style?: CSSProperties
}) {
  return (
    <span
      style={{
        fontFamily: mono,
        fontSize: 10.5,
        fontWeight: 600,
        padding: '4px 11px',
        borderRadius: 20,
        border: `1px solid ${color ? `color-mix(in srgb, ${color} 45%, var(--line))` : 'var(--line)'}`,
        background: color ? `color-mix(in srgb, ${color} 14%, transparent)` : 'var(--chip)',
        color: color || 'var(--muted)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  )
}

export function Avatar({ ini, size = 30 }: { ini: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--grad)',
        color: '#fff',
        fontFamily: mono,
        fontSize: size * 0.36,
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {ini}
    </div>
  )
}

export const RISK_COLOR: Record<string, string> = {
  low: 'var(--brandA)',
  medium: 'var(--warn)',
  high: 'var(--accent)',
  critical: '#ff7a45',
  Low: '#2E93E6',
  Medium: '#ffb020',
  High: '#ff7a45',
  Critical: '#ff3d6e',
}

// View heading block: mono eyebrow + H1
export function ViewHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <Label style={{ color: 'var(--brandA)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 14, height: 2, background: 'var(--brandA)', display: 'inline-block' }} />
        {eyebrow}
      </Label>
      <H1>{title}</H1>
      {sub && (
        <p style={{ color: 'var(--muted)', fontSize: 13.5, maxWidth: 760, marginTop: 10, lineHeight: 1.55 }}>{sub}</p>
      )}
    </div>
  )
}
