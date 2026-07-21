import type {
  Capabilities,
  Person,
  Persona,
  RoleId,
  Stage,
  StageMeta,
  ViewId,
} from '../types'

export const STAGE_ORDER: Stage[] = [
  'proposed',
  'policy',
  'approval',
  'manifest',
  'running',
  'evidence',
]

export const STAGE_META: Record<Stage, StageMeta> = {
  proposed: { label: 'ActionIntent', sub: 'AI proposes', glyph: '✦', color: '#2E93E6' },
  policy: { label: 'Policy check', sub: 'Deterministic', glyph: '⚖', color: '#ffb020' },
  approval: { label: 'Human approval', sub: 'Four-eyes', glyph: '◎', color: '#ff3d6e' },
  manifest: { label: 'JobManifest', sub: 'Signed', glyph: '⬢', color: '#a78bfa' },
  running: { label: 'Runner', sub: 'Ephemeral Kali', glyph: '▶', color: '#2E93E6' },
  evidence: { label: 'Evidence', sub: 'Preserved', glyph: '❖', color: '#37d39b' },
  denied: { label: 'Denied', sub: 'Fail-closed', glyph: '⊘', color: '#ff3d6e' },
}

export const PERSONAS: Persona[] = [
  { id: 'pentester', name: 'Pentester', ini: 'OH', desc: 'Authorised app & API testing' },
  { id: 'hacker', name: 'Ethical Hacker', ini: 'EN', desc: 'Offensive validation & privesc' },
  { id: 'admin', name: 'Platform Administrator', ini: 'AS', desc: 'Access, adapters, governance' },
  { id: 'stakeholder', name: 'Stakeholder', ini: 'JF', desc: 'Read-only dashboards & reports' },
]

export const PERSON_BY_ROLE: Record<RoleId, Person> = {
  pentester: { name: 'Omar Haddad', ini: 'OH' },
  hacker: { name: 'Erik Nilsson', ini: 'EN' },
  admin: { name: 'Anna Svensson', ini: 'AS' },
  stakeholder: { name: 'Johan Falk', ini: 'JF' },
}

const ALL_ASSESS_VIEWS: ViewId[] = [
  'overview',
  'osint',
  'threats',
  'tests',
  'console',
  'runbooks',
  'approvals',
  'findings',
  'report',
  'analytics',
  'ai',
  'engagements',
  'adapters',
  'runners',
  'connectors',
  'settings',
]

export const CAPS: Record<RoleId, Capabilities> = {
  pentester: {
    propose: true,
    run: true,
    approve: false,
    grant: false,
    readonly: false,
    canTarget: true,
    offensive: false,
    views: ALL_ASSESS_VIEWS,
  },
  hacker: {
    propose: true,
    run: true,
    approve: false,
    grant: false,
    readonly: false,
    canTarget: true,
    offensive: true,
    views: ALL_ASSESS_VIEWS,
  },
  admin: {
    propose: false,
    run: false,
    approve: true,
    grant: true,
    readonly: false,
    canTarget: false,
    offensive: false,
    views: [
      'overview',
      'console',
      'runbooks',
      'approvals',
      'findings',
      'report',
      'analytics',
      'ai',
      'access',
      'engagements',
      'adapters',
      'runners',
      'connectors',
      'settings',
    ],
  },
  stakeholder: {
    propose: false,
    run: false,
    approve: false,
    grant: false,
    readonly: true,
    canTarget: false,
    offensive: false,
    views: ['overview', 'findings', 'report', 'analytics', 'engagements'],
  },
}

export const CAP_MATRIX: { cap: string; p: Record<RoleId, boolean | 'req'> }[] = [
  { cap: 'View dashboards & posture', p: { pentester: true, hacker: true, admin: true, stakeholder: true } },
  { cap: 'Propose ActionIntents', p: { pentester: true, hacker: true, admin: false, stakeholder: false } },
  { cap: 'Run low-impact jobs', p: { pentester: true, hacker: true, admin: false, stakeholder: false } },
  { cap: 'Internal-network testing', p: { pentester: 'req', hacker: true, admin: false, stakeholder: false } },
  { cap: 'Exploit validation', p: { pentester: 'req', hacker: true, admin: false, stakeholder: false } },
  { cap: 'Privilege escalation', p: { pentester: 'req', hacker: 'req', admin: false, stakeholder: false } },
  { cap: 'Approve (four-eyes)', p: { pentester: false, hacker: false, admin: true, stakeholder: false } },
  { cap: 'Grant capabilities & map roles', p: { pentester: false, hacker: false, admin: true, stakeholder: false } },
]

// Nav groups (SDD §4.0). Each item is gated by CAPS[role].views.
export interface NavItem {
  id: ViewId
  label: string
  glyph: string
  badge?: 'live'
}
export interface NavGroup {
  group: string
  items: NavItem[]
}

export const NAV: NavGroup[] = [
  {
    group: 'ASSESS',
    items: [
      { id: 'overview', label: 'Engagement Overview', glyph: '◆' },
      { id: 'osint', label: 'OSINT', glyph: '◎' },
      { id: 'threats', label: 'Threat Model', glyph: '◇' },
      { id: 'tests', label: 'Test Plan', glyph: '▤' },
      { id: 'console', label: 'Assessment Console', glyph: '▶', badge: 'live' },
      { id: 'runbooks', label: 'Runbooks', glyph: '◈' },
    ],
  },
  {
    group: 'GOVERN',
    items: [
      { id: 'approvals', label: 'Approvals & Policy', glyph: '⚖' },
      { id: 'findings', label: 'Findings & Evidence', glyph: '⚑' },
      { id: 'report', label: 'Reporting', glyph: '⊟' },
      { id: 'analytics', label: 'Analytics', glyph: '▦' },
    ],
  },
  {
    group: 'INTELLIGENCE',
    items: [{ id: 'ai', label: 'AI & Audit', glyph: '✦' }],
  },
  {
    group: 'PLATFORM',
    items: [
      { id: 'adapters', label: 'Tool Adapters', glyph: '⊞' },
      { id: 'connectors', label: 'OSINT Connectors', glyph: '◇' },
      { id: 'runners', label: 'Kali Runners', glyph: '▶' },
      { id: 'settings', label: 'Integrations & Keys', glyph: '⚙' },
    ],
  },
  {
    group: 'ADMINISTER',
    items: [{ id: 'access', label: 'Access & Roles', glyph: '◉' }],
  },
]
