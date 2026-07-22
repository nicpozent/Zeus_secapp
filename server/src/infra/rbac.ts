// Server-side RBAC (invariant #6; CLAUDE.md: "RBAC enforced server-side, not
// just in the UI"). The UI hides things for UX, but THIS is the authority.

import type { RoleId } from '../domain/types'

export interface Capabilities {
  propose: boolean
  run: boolean
  approve: boolean
  grant: boolean
  offensive: boolean
}

export const CAPS: Record<RoleId, Capabilities> = {
  pentester: { propose: true, run: true, approve: false, grant: false, offensive: false },
  hacker: { propose: true, run: true, approve: false, grant: false, offensive: true },
  admin: { propose: false, run: false, approve: true, grant: true, offensive: false },
  stakeholder: { propose: false, run: false, approve: false, grant: false, offensive: false },
}

export function can(role: RoleId, cap: keyof Capabilities): boolean {
  return CAPS[role][cap]
}
