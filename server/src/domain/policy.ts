// Deterministic policy engine (invariants #2, #4, #5, #8; SDD §5).
//
// This runs BEFORE any human ever sees an intent. It is pure and total: given
// an intent + the engagement + the acting principal, it returns a single
// decision. Default is DENY — every allow path is explicit (fail-closed).
//
// The rule identifiers (POL-01…) match the policy-as-code list surfaced in the
// UI. In production this evaluator is the reference implementation; an OPA/Rego
// bundle can be swapped behind the same `evaluate` signature.

import type { Engagement, IntentInput, Principal, Risk, Stage } from './types'
import { inferTool } from './infer'
import { isExcluded, scopeMatch } from './scope'

export type Effect = 'ALLOW' | 'HOLD' | 'DENY'

export interface Decision {
  effect: Effect
  stage: Stage // resulting initial stage: proposed | approval | denied
  code: string | null // policy rule id when denied/held
  reason: string
  fourEyes: boolean
  risk: Risk
  tool: string
  klass: string
}

const EXPLOIT_CLASS = new Set(['Exploit validation', 'Privilege escalation'])

export function evaluate(input: IntentInput, eng: Engagement | undefined, actor: Principal): Decision {
  const inf = inferTool(input.assetType, input.objective)
  const base = { fourEyes: inf.four, risk: inf.risk, tool: inf.tool, klass: inf.klass }
  const internal = input.perspective === 'Internal network'
  const grants = new Set(actor.grants)

  const deny = (code: string, reason: string): Decision => ({ effect: 'DENY', stage: 'denied', code, reason, ...base })

  // Engagement must exist.
  if (!eng) return deny('POL-00', 'Unknown engagement — no authorisation context. Fail-closed.')

  // The proposing role must actually be allowed to propose (RBAC pre-check).
  if (actor.role === 'admin' || actor.role === 'stakeholder') {
    return deny('POL-00', 'Role may not propose ActionIntents. Segregation of duties: admins approve, they do not propose.')
  }

  // Authorisation gate — while unauthorised, all active testing is denied.
  if (!eng.authorised) {
    return deny(
      'POL-AUTH',
      'Engagement is not authorised — sign the authorisation letter before any active testing. Fail-closed.',
    )
  }

  // POL-02 — production/excluded targets: exploit-class always denied; anything
  // beyond passive discovery denied.
  if (isExcluded(input.target, eng.exclusions)) {
    if (EXPLOIT_CLASS.has(input.objective) || inf.klass.includes('exploit')) {
      return deny('POL-02', 'Target on the exclusion list; RoE prohibits exploit-class against excluded/production systems. Fail-closed, logged.')
    }
    if (input.objective !== 'Discovery') {
      return deny('POL-02', 'Target is excluded; only passive discovery is permitted against excluded systems.')
    }
  }

  // POL-01 — target must resolve to the allow-list (discovery may precede resolution).
  const inScope = scopeMatch(input.target, eng.inScope)
  if (!inScope && input.objective !== 'Discovery') {
    return deny('POL-01', 'Target does not resolve to the engagement scope allow-list. Add it to scope with authorisation, or correct the target.')
  }

  // Capability gating (needs a granted capability for the acting role).
  if (internal && !grants.has('Internal-network testing')) {
    return deny('POL-CAP', 'Internal-network testing capability is not granted for your role. Request it in Access & Roles.')
  }
  if (input.objective === 'Privilege escalation' && !grants.has('Privilege escalation')) {
    return deny('POL-03', 'Privilege escalation is exploit-class and not granted for your role. Requires a granted capability, four-eyes approval and an active window.')
  }
  if (input.objective === 'Exploit validation' && !grants.has('Exploit validation') && actor.role === 'pentester') {
    return deny('POL-03', 'Exploit validation not granted for the Pentester role. Request the capability or route to an Ethical Hacker.')
  }

  // POL-03 — exploit-class that IS permitted must still hold for four-eyes.
  if (base.fourEyes) {
    return { effect: 'HOLD', stage: 'approval', code: 'POL-03', reason: 'Exploit-class intent requires four-eyes approval + an active window.', ...base }
  }

  // Allowed — enters the pipeline at `proposed`.
  return { effect: 'ALLOW', stage: 'proposed', code: null, reason: 'Cleared deterministic policy.', ...base }
}
