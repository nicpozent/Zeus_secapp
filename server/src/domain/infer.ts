import type { Risk } from './types'

export interface InferResult {
  tool: string
  klass: string
  risk: Risk
  four: boolean
}

// Deterministic mapping from (asset type, objective) to Kali tool + action
// class + risk + four-eyes requirement. Mirrors the frontend inference so the
// UI preview matches the server's authoritative decision.
export function inferTool(assetType: string, objective: string): InferResult {
  if (objective === 'Privilege escalation') {
    return { tool: 'linpeas/winpeas', klass: 'privilege-escalation', risk: 'high', four: true }
  }
  if (objective === 'Exploit validation') {
    return { tool: 'metasploit', klass: 'exploit-validation', risk: 'high', four: true }
  }
  const m: Record<string, { tool: string; risk: Risk }> = {
    Database: { tool: 'sqlmap', risk: 'medium' },
    'IIS / Website': { tool: 'nuclei', risk: 'medium' },
    'Server / Host': { tool: 'nmap', risk: 'medium' },
    'Application server': { tool: 'nuclei', risk: 'medium' },
    'Network range': { tool: 'nmap', risk: 'medium' },
  }
  const t = m[assetType] || { tool: 'httpx', risk: 'low' as Risk }
  return {
    tool: t.tool,
    klass: objective === 'Discovery' ? 'passive' : 'active · low-impact',
    risk: t.risk,
    four: false,
  }
}
